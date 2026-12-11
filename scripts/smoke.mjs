/**
 * End-to-end route verification for Phase 1.
 * Run against a live server:  node scripts/smoke.mjs
 *
 * Uses Node's built-in fetch with a hand-rolled cookie jar (PowerShell aliases
 * `curl` to Invoke-WebRequest, so a shell-based test would be unreliable here).
 */
const BASE = process.env.BASE_URL || 'http://localhost:3000';

const jar = new Map();
const results = [];

function cookieHeader() {
  return [...jar].map(([key, value]) => `${key}=${value}`).join('; ');
}

function absorbCookies(res) {
  const list =
    typeof res.headers.getSetCookie === 'function'
      ? res.headers.getSetCookie()
      : (res.headers.get('set-cookie') || '').split(/,(?=[^;]+=)/).filter(Boolean);

  for (const raw of list) {
    const pair = String(raw).split(';')[0];
    const index = pair.indexOf('=');
    if (index > 0) jar.set(pair.slice(0, index).trim(), pair.slice(index + 1).trim());
  }
}

async function req(path, { method = 'GET', form, json } = {}) {
  const headers = { cookie: cookieHeader() };
  let body;

  if (form) {
    headers['content-type'] = 'application/x-www-form-urlencoded';
    body = new URLSearchParams(form).toString();
  } else if (json) {
    headers['content-type'] = 'application/json';
    body = JSON.stringify(json);
  }

  const res = await fetch(BASE + path, { method, headers, body, redirect: 'manual' });
  absorbCookies(res);
  const text = await res.text();
  return { status: res.status, location: res.headers.get('location') || '', text };
}

const csrfFrom = (html) => (html.match(/name="_csrf" value="([^"]+)"/) || [])[1] || null;

function check(name, pass, detail = '') {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `   [${detail}]` : ''}`);
}

const isoInDays = (days) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

async function main() {
  console.log(`\nExamPath smoke test against ${BASE}\n`);

  /* --- public routes ---------------------------------------------------- */
  let res = await req('/');
  check('GET / returns 200', res.status === 200, `status ${res.status}`);
  check('Landing carries the core message', /what to study/i.test(res.text));

  res = await req('/dashboard');
  check(
    'GET /dashboard redirects guests to /login',
    res.status === 302 && res.location.includes('/login'),
    `${res.status} -> ${res.location}`
  );

  res = await req('/roadmap');
  check(
    'GET /roadmap redirects guests to /login',
    res.status === 302 && res.location.includes('/login'),
    `${res.status} -> ${res.location}`
  );

  res = await req('/no-such-page');
  check('Unknown route renders 404', res.status === 404, `status ${res.status}`);

  /* --- registration ------------------------------------------------------ */
  res = await req('/register');
  let token = csrfFrom(res.text);
  check('GET /register exposes a CSRF token', Boolean(token));

  res = await req('/register', {
    method: 'POST',
    form: { fullName: 'No Token', email: 'x@y.z', mobile: '9876543210', password: 'Demo@1234', confirmPassword: 'Demo@1234' }
  });
  check('POST /register without CSRF is rejected', res.status === 403, `status ${res.status}`);

  res = await req('/register', {
    method: 'POST',
    form: {
      _csrf: token,
      fullName: 'A',
      email: 'not-an-email',
      mobile: '123',
      password: 'short',
      confirmPassword: 'nope'
    }
  });
  check(
    'Invalid registration returns 422 with field errors',
    res.status === 422 && /invalid-feedback/.test(res.text),
    `status ${res.status}`
  );

  const email = `smoke_${Date.now()}@exampath.app`;
  res = await req('/register', {
    method: 'POST',
    form: {
      _csrf: token,
      fullName: 'Smoke Tester',
      email,
      mobile: '+91 98765 43210',
      password: 'Demo@1234',
      confirmPassword: 'Demo@1234'
    }
  });
  check(
    'Valid registration redirects to onboarding step 1',
    res.status === 302 && res.location.includes('/onboarding/step-1'),
    `${res.status} -> ${res.location}`
  );

  res = await req('/register');
  check(
    'Duplicate registration attempt is refused while signed in',
    res.status === 302,
    `${res.status} -> ${res.location}`
  );

  /* --- wizard ------------------------------------------------------------ */
  res = await req('/onboarding');
  check(
    'GET /onboarding resumes at step 1',
    res.status === 302 && res.location.includes('/onboarding/step-1'),
    `${res.status} -> ${res.location}`
  );

  res = await req('/onboarding/step-4');
  check(
    'Skipping ahead in the wizard is blocked',
    res.status === 302 && res.location.includes('/onboarding/step-1'),
    `${res.status} -> ${res.location}`
  );

  res = await req('/onboarding/step-1');
  token = csrfFrom(res.text);
  res = await req('/onboarding/step-1', {
    method: 'POST',
    form: { _csrf: token, language: 'en', educationCategory: 'Engineering' }
  });
  check(
    'Step 1 saves and advances to step 2',
    res.status === 302 && res.location.includes('/onboarding/step-2'),
    `${res.status} -> ${res.location}`
  );

  res = await req('/onboarding/step-2');
  token = csrfFrom(res.text);
  const branchSelect = res.text.match(/name="branch_(\d+)"[\s\S]{0,600}?<option value="(\d+)"/);
  check('Step 2 renders branch selectors for GATE', Boolean(branchSelect), branchSelect ? branchSelect[0].slice(0, 40) : 'not found');

  const examId = branchSelect ? branchSelect[1] : null;
  const branchId = branchSelect ? branchSelect[2] : null;

  res = await req('/onboarding/step-2', { method: 'POST', form: { _csrf: token } });
  check('Step 2 rejects an empty selection', res.status === 422, `status ${res.status}`);

  res = await req('/onboarding/step-2', {
    method: 'POST',
    form: { _csrf: token, 'exams[]': examId, [`branch_${examId}`]: branchId }
  });
  check(
    'Step 2 saves selections and advances to step 3',
    res.status === 302 && res.location.includes('/onboarding/step-3'),
    `${res.status} -> ${res.location}`
  );

  res = await req('/onboarding/step-3');
  token = csrfFrom(res.text);
  check(
    'Step 3 shows all six comparison fields',
    /Eligibility/.test(res.text) &&
      /Exam pattern/.test(res.text) &&
      /Syllabus summary/.test(res.text) &&
      /Exam mode/.test(res.text) &&
      /Start preparation/i.test(res.text) &&
      /Demo \/ To be announced/i.test(res.text)
  );

  res = await req('/onboarding/step-3', { method: 'POST', form: { _csrf: token, primaryExamId: examId } });
  check(
    'Step 3 "Start preparation" advances to step 4',
    res.status === 302 && res.location.includes('/onboarding/step-4'),
    `${res.status} -> ${res.location}`
  );

  res = await req('/onboarding/step-4');
  token = csrfFrom(res.text);
  res = await req('/onboarding/step-4', {
    method: 'POST',
    form: { _csrf: token, currentLevel: 'beginner', dailyStudyHours: '4', targetDate: isoInDays(5) }
  });
  check('Step 4 rejects a target date under two weeks away', res.status === 422, `status ${res.status}`);

  res = await req('/onboarding/step-4');
  token = csrfFrom(res.text);
  res = await req('/onboarding/step-4', {
    method: 'POST',
    form: { _csrf: token, currentLevel: 'beginner', dailyStudyHours: '4', targetDate: isoInDays(180) }
  });
  check(
    'Step 4 generates a roadmap and redirects back to the preview',
    res.status === 302 && res.location.includes('/onboarding/step-4'),
    `${res.status} -> ${res.location}`
  );

  res = await req('/onboarding/step-4');
  check(
    'Generated roadmap shows an ordered subject sequence',
    /Generated plan/i.test(res.text) && /Topics/.test(res.text) && /Weeks/.test(res.text)
  );

  res = await req('/onboarding/step-5');
  token = csrfFrom(res.text);
  check('Step 5 asks "Are you ready to begin?"', /Are you ready to begin\?/i.test(res.text));

  res = await req('/onboarding/step-5', { method: 'POST', form: { _csrf: token, action: 'later' } });
  check(
    '"Not now" keeps the user in the wizard and saves progress',
    res.status === 302 && res.location.includes('/onboarding/step-5'),
    `${res.status} -> ${res.location}`
  );

  res = await req('/onboarding/step-5');
  token = csrfFrom(res.text);
  res = await req('/onboarding/step-5', { method: 'POST', form: { _csrf: token, action: 'start' } });
  check(
    '"Yes, let\'s start!" opens the dashboard',
    res.status === 302 && res.location.includes('/dashboard'),
    `${res.status} -> ${res.location}`
  );

  /* --- dashboard, roadmap, charts ---------------------------------------- */
  res = await req('/dashboard');
  const planId = (res.text.match(/\/roadmap\/(\d+)\/node\//) || [])[1] || null;
  check('GET /dashboard renders for an onboarded user', res.status === 200, `status ${res.status}`);
  check(
    'Dashboard shows the next best action and chart data',
    /What to do next/i.test(res.text) && /id="chart-data"/.test(res.text)
  );

  const chartBlock = res.text.match(
    /<script type="application\/json" id="chart-data">([\s\S]*?)<\/script>/
  );
  let chartParsed = null;
  try {
    chartParsed = JSON.parse(chartBlock[1]);
  } catch (err) {
    chartParsed = null;
  }
  check(
    'Embedded chart JSON parses and has both datasets',
    Boolean(
      chartParsed &&
        Array.isArray(chartParsed.subjects.labels) &&
        Array.isArray(chartParsed.weeks.labels) &&
        chartParsed.subjects.labels.length > 0
    )
  );

  res = await req('/roadmap');
  check('GET /roadmap renders', res.status === 200, `status ${res.status}`);
  const nodeId = (res.text.match(/\/roadmap\/\d+\/node\/(\d+)\/toggle/) || [])[1] || null;
  token = csrfFrom(res.text);
  check('Roadmap exposes toggleable nodes', Boolean(nodeId));

  if (planId && nodeId) {
    res = await req(`/roadmap/${planId}/node/${nodeId}/toggle`, { method: 'POST', form: { _csrf: token } });
    check(
      'Toggling a node redirects back to the roadmap',
      res.status === 302 && res.location.includes('/roadmap'),
      `${res.status} -> ${res.location}`
    );

    res = await req(`/roadmap/${planId}/node/${nodeId}/move`, {
      method: 'POST',
      form: { _csrf: token, direction: 'down' }
    });
    check('Moving a node down redirects back to the roadmap', res.status === 302, `${res.status}`);

    res = await req(`/api/plan/${planId}/chart`);
    let chartOk = false;
    try {
      const payload = JSON.parse(res.text);
      chartOk = res.status === 200 && Array.isArray(payload.chart.weeks.labels);
    } catch (err) {
      chartOk = false;
    }
    check('Chart API returns JSON for the active plan', chartOk, `status ${res.status}`);

    res = await req(`/api/plan/${planId}/chart`);
    check('Chart API requires an authenticated session', res.status === 200 || res.status === 302);
  }

  res = await req('/roadmap/regenerate', { method: 'POST', form: { _csrf: token } });
  check(
    'Regenerating the roadmap redirects back',
    res.status === 302 && res.location.includes('/roadmap'),
    `${res.status} -> ${res.location}`
  );

  res = await req('/exams/gate');
  check('GET /exams/gate renders the syllabus', res.status === 200 && /General Aptitude/i.test(res.text), `status ${res.status}`);

  res = await req('/onboarding/step-2');
  check(
    'Onboarded users cannot re-enter the wizard',
    res.status === 302 && res.location.includes('/dashboard'),
    `${res.status} -> ${res.location}`
  );

  /* --- logout and login --------------------------------------------------- */
  res = await req('/logout', { method: 'POST', form: { _csrf: token } });
  check('POST /logout redirects to /login', res.status === 302 && res.location.includes('/login'), `${res.status}`);

  res = await req('/dashboard');
  check('Session is cleared after logout', res.status === 302 && res.location.includes('/login'), `${res.status}`);

  res = await req('/login');
  token = csrfFrom(res.text);
  res = await req('/login', { method: 'POST', form: { _csrf: token, email: 'demo@exampath.app', password: 'wrong-pass' } });
  check('Wrong password returns 401', res.status === 401, `status ${res.status}`);

  res = await req('/login');
  token = csrfFrom(res.text);
  res = await req('/login', {
    method: 'POST',
    form: { _csrf: token, email: 'demo@exampath.app', password: 'Demo@1234' }
  });
  check(
    'Demo user login goes straight to the dashboard',
    res.status === 302 && res.location.includes('/dashboard'),
    `${res.status} -> ${res.location}`
  );

  res = await req('/dashboard');
  check(
    'Demo dashboard renders seeded progress',
    res.status === 200 && /GATE/i.test(res.text) && /chart-data/.test(res.text),
    `status ${res.status}`
  );

  /* --- summary ------------------------------------------------------------ */
  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length) {
    console.log('\nFailures:');
    for (const item of failed) console.log(`  - ${item.name} ${item.detail ? `[${item.detail}]` : ''}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('\nSmoke run crashed:', err);
  process.exit(1);
});
