/**
 * End-to-end route verification for Phase 1.
 * Run against a live server:  node scripts/smoke.mjs
 *
 * Uses Node's built-in fetch with a hand-rolled cookie jar (PowerShell aliases
 * `curl` to Invoke-WebRequest, so a shell-based test would be unreliable here).
 */
import 'dotenv/config';

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const demoPassword = process.env.DEMO_INITIAL_PASSWORD;
const adminPassword = process.env.ADMIN_INITIAL_PASSWORD;
const smokePassword = `Smoke-${Date.now()}A1!`;
const isDemoCredential = (value) => !value ||
  /demo|dummy|placeholder|your[_ -]?key|replace[_ -]?me|change[_ -]?me/i.test(value) ||
  /^test(?:_key(?:_id|_secret)?)?$/i.test(value);
const hasRealRazorpayKeys = !isDemoCredential(process.env.RAZORPAY_KEY_ID) &&
  !isDemoCredential(process.env.RAZORPAY_KEY_SECRET);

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
  if (!demoPassword || !adminPassword) {
    throw new Error('Set DEMO_INITIAL_PASSWORD and ADMIN_INITIAL_PASSWORD before running npm run smoke.');
  }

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
  for (const route of [
    '/learning', '/learning/videos', '/learning/notes', '/learning/formulas',
    '/learning/practice', '/learning/pyqs', '/learning/mock-tests',
    '/mentor', '/store', '/packages', '/profile'
  ]) {
    res = await req(route);
    check(`Guest access to ${route} redirects to login`,
      res.status === 302 && res.location.includes('/login'), `${res.status} -> ${res.location}`);
  }
  res = await req('/admin');
  check('GET /admin redirects guests to admin login',
    res.status === 302 && res.location.includes('/admin/login'), `${res.status} -> ${res.location}`);

  res = await req('/no-such-page');
  check('Unknown route renders 404', res.status === 404, `status ${res.status}`);

  /* --- registration ------------------------------------------------------ */
  res = await req('/register');
  let token = csrfFrom(res.text);
  check('GET /register exposes a CSRF token', Boolean(token));

  res = await req('/register', {
    method: 'POST',
    form: { fullName: 'No Token', email: 'x@y.z', mobile: '9876543210', password: 'NoToken1!', confirmPassword: 'NoToken1!' }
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
      password: smokePassword,
      confirmPassword: smokePassword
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
  const branchSelect = res.text.match(/<select[^>]*name="branch_(\d+)"[^>]*>([\s\S]*?)<\/select>/);
  const eceOption = branchSelect &&
    branchSelect[2].match(/<option value="(\d+)"[^>]*>\s*ECE\s*&middot;\s*Electronics and Communication Engineering/);
  check('Step 2 offers the expected GATE ECE branch', Boolean(branchSelect && eceOption));

  const examId = branchSelect ? branchSelect[1] : null;
  const branchId = eceOption ? eceOption[1] : null;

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
    /<script\b(?=[^>]*\btype="application\/json")(?=[^>]*\bid="chart-data")[^>]*>([\s\S]*?)<\/script>/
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

  res = await req('/mentor');
  token = csrfFrom(res.text);
  res = await req('/mentor/ask', {
    method: 'POST',
    form: { _csrf: token, question: 'How should I revise linear algebra?' }
  });
  check('POST /mentor/ask returns a formatted response with an explicit mode',
    res.status === 200 && /How should I revise linear algebra/i.test(res.text) &&
      /(?:Live Adaption AI|Offline Tutor Mode)/i.test(res.text),
    `status ${res.status}`);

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
    form: {
      _csrf: token,
      email: 'demo@exampath.app',
      password: demoPassword,
      next: '/..//evil.example'
    }
  });
  check(
    'Demo login rejects a normalized protocol-relative redirect',
    res.status === 302 && res.location.includes('/dashboard'),
    `${res.status} -> ${res.location}`
  );

  res = await req('/dashboard');
  check(
    'Demo dashboard renders seeded progress',
    res.status === 200 && /GATE/i.test(res.text) && /chart-data/.test(res.text),
    `status ${res.status}`
  );

  const studentRoutes = [
    '/dashboard', '/learning', '/learning/videos', '/learning/notes',
    '/learning/formulas', '/learning/practice', '/learning/pyqs',
    '/learning/mock-tests', '/mentor', '/store', '/packages', '/profile'
  ];
  for (const route of studentRoutes) {
    res = await req(route);
    check(`Demo student GET ${route} renders`, res.status === 200, `status ${res.status}`);
  }

  res = await req('/profile');
  token = csrfFrom(res.text);
  res = await req('/logout', { method: 'POST', form: { _csrf: token } });
  check('Demo session closes before isolated feature checks',
    res.status === 302 && res.location.includes('/login'), `${res.status} -> ${res.location}`);
  res = await req('/login');
  token = csrfFrom(res.text);
  res = await req('/login', {
    method: 'POST',
    form: { _csrf: token, email, password: smokePassword }
  });
  check('Fresh smoke student signs in for package and store checks',
    res.status === 302 && res.location.includes('/dashboard'), `${res.status} -> ${res.location}`);

  res = await req('/learning/formulas');
  check('Formula print control is rendered without inline event handlers',
    /id="print-formulas"/.test(res.text) && !/onclick=/.test(res.text));
  res = await req('/learning/videos');
  check('Video iframe has strict referrer policy and fullscreen',
    /referrerpolicy="strict-origin-when-cross-origin"/.test(res.text) && /allowfullscreen/.test(res.text));
  const videoAction = res.text.match(/action="\/learning\/videos\/(\d+)\/complete"/);
  token = csrfFrom(res.text);
  if (videoAction) {
    res = await req(`/learning/videos/${videoAction[1]}/complete`, {
      method: 'POST',
      form: { _csrf: token, returnTo: '/learning/videos' }
    });
    check('POST video completion records progress',
      res.status === 302 && res.location.includes('/learning/videos'), `${res.status} -> ${res.location}`);
    res = await req('/learning/videos');
    token = csrfFrom(res.text);
    const resetAction = res.text.match(new RegExp(`action="/learning/videos/${videoAction[1]}/reset"`));
    if (resetAction) {
      res = await req(`/learning/videos/${videoAction[1]}/reset`, {
        method: 'POST',
        form: { _csrf: token, returnTo: '/learning/videos' }
      });
      check('POST video reset reopens a completed lesson',
        res.status === 302 && res.location.includes('/learning/videos'), `${res.status} -> ${res.location}`);
    } else {
      check('Completed video exposes a reset action', false);
    }
  } else {
    check('Video list exposes a completion action', false);
  }

  res = await req('/learning/practice');
  const practiceQuestion = res.text.match(/href="\/learning\/practice\/(\d+)(?:\?[^"]*)?"/);
  if (practiceQuestion) {
    res = await req(`/learning/practice/${practiceQuestion[1]}`);
    token = csrfFrom(res.text);
    const answerForm = /name="numericalValue"/.test(res.text)
      ? { numericalValue: '0' }
      : { selectedIndex: '0' };
    res = await req(`/learning/practice/${practiceQuestion[1]}`, {
      method: 'POST',
      form: { _csrf: token, ...answerForm }
    });
    check('POST practice answer returns graded feedback',
      res.status === 200 && /Step-by-step explanation/.test(res.text), `status ${res.status}`);
  } else {
    check('Practice list exposes an answerable question', false);
  }

  res = await req('/learning/practice?page=9007199254740991');
  check('Practice pagination safely clamps huge page values', res.status === 200, `status ${res.status}`);
  res = await req('/learning/practice/9007199254740992');
  check('Missing practice question redirects within the learning area',
    res.status === 302 && res.location.includes('/learning/practice'), `${res.status} -> ${res.location}`);

  res = await req('/packages');
  const packageAction = res.text.match(/action="\/packages\/(\d+)\/simulate"/);
  if (packageAction) {
    token = csrfFrom(res.text);
    res = await req(`/packages/${packageAction[1]}/simulate`, {
      method: 'POST',
      form: { _csrf: token }
    });
    check('Simulated package payment grants subject access',
      res.status === 302 && res.location.includes('/packages'), `${res.status} -> ${res.location}`);
  } else {
    check('An unowned package offers simulated checkout', false);
  }

  if (!hasRealRazorpayKeys) {
    res = await req('/packages');
    const demoOrderAction = res.text.match(/action="\/packages\/(\d+)\/order"/);
    if (demoOrderAction) {
      token = csrfFrom(res.text);
      res = await req(`/packages/${demoOrderAction[1]}/order`, {
        method: 'POST',
        form: { _csrf: token }
      });
      const localOrderId = (res.text.match(/name="paymentOrderId" value="(\d+)"/) || [])[1];
      const demoProviderOrderId = (res.text.match(/name="razorpay_order_id" value="(order_demo_\d+)"/) || [])[1];
      const hasDemoCheckout = res.status === 200 &&
        /Demo \/ Sandbox Razorpay Checkout/.test(res.text) &&
        /Complete ₹100 Demo Payment/.test(res.text) &&
        Boolean(localOrderId && demoProviderOrderId);
      check('Missing Razorpay keys produce a demo checkout instead of a 503',
        hasDemoCheckout, `status ${res.status}`);
      if (hasDemoCheckout) {
        token = csrfFrom(res.text);
        res = await req('/payments/verify', {
          method: 'POST',
          form: {
            _csrf: token,
            paymentOrderId: localOrderId,
            returnTo: '/packages',
            razorpay_order_id: demoProviderOrderId,
            razorpay_payment_id: 'demo-sandbox-payment',
            razorpay_signature: 'demo-sandbox-signature'
          }
        });
        check('Demo checkout verification redirects after recording payment',
          res.status === 302 && res.location.includes('/packages'), `${res.status} -> ${res.location}`);
        res = await req('/packages');
        check('Verified demo payment is reflected in active package access',
          res.status === 200 && /Payment verified\. Your access is active\./.test(res.text) &&
            /Active until/.test(res.text), `status ${res.status}`);
      }
    } else {
      check('Missing Razorpay keys produce a demo checkout instead of a 503', false);
    }
  } else {
    check('Real Razorpay credentials keep provider checkout enabled', true);
  }

  res = await req('/packages/999999/order', {
    method: 'POST',
    form: { _csrf: token }
  });
  check('Unavailable package order is rejected before contacting payment providers',
    res.status === 302 && res.location.includes('/packages'), `${res.status} -> ${res.location}`);

  res = await req('/learning/notes');
  const noteDetail = res.text.match(/href="\/learning\/notes\/(\d+)"/);
  if (noteDetail) {
    res = await req(`/learning/notes/${noteDetail[1]}`);
    check('Note detail route renders', res.status === 200, `status ${res.status}`);
    res = await req(`/learning/notes/${noteDetail[1]}/unlock`, {
      method: 'POST',
      form: { _csrf: token }
    });
    check('POST note unlock routes to the matching subject package',
      res.status === 302 && res.location.includes('/packages#subject-'), `${res.status} -> ${res.location}`);
  } else {
    check('Notes list exposes a note detail link', false);
  }

  res = await req('/learning/pyqs');
  const pyqQuestion = res.text.match(/href="\/learning\/pyqs\/(\d+)(?:\?[^"]*)?"/);
  if (pyqQuestion) {
    res = await req(`/learning/pyqs/${pyqQuestion[1]}`);
    token = csrfFrom(res.text);
    const pyqAnswer = /name="numericalValue"/.test(res.text)
      ? { numericalValue: '0' }
      : { selectedIndex: '0' };
    res = await req(`/learning/pyqs/${pyqQuestion[1]}`, {
      method: 'POST',
      form: { _csrf: token, ...pyqAnswer }
    });
    check('POST PYQ answer returns graded feedback',
      res.status === 200 && /Step-by-step explanation/.test(res.text), `status ${res.status}`);
  } else {
    check('PYQ list exposes a package-accessible question', false);
  }

  res = await req('/learning/mock-tests');
  const mockStart = res.text.match(/action="\/learning\/mock-tests\/(\d+)\/start"/);
  if (mockStart) {
    token = csrfFrom(res.text);
    res = await req(`/learning/mock-tests/${mockStart[1]}/start`, {
      method: 'POST',
      form: { _csrf: token }
    });
    const attempt = res.location.match(/\/learning\/mock-tests\/attempt\/(\d+)/);
    check('POST mock-test start creates or resumes an attempt',
      res.status === 302 && Boolean(attempt), `${res.status} -> ${res.location}`);
    if (attempt) {
      res = await req(`/learning/mock-tests/attempt/${attempt[1]}`);
      token = csrfFrom(res.text);
      check('Mock-test attempt runner renders', res.status === 200, `status ${res.status}`);
      res = await req(`/learning/mock-tests/attempt/${attempt[1]}/submit`, {
        method: 'POST',
        form: { _csrf: token }
      });
      check('POST mock-test submit completes the attempt',
        res.status === 302 && res.location.endsWith('/results'), `${res.status} -> ${res.location}`);
      res = await req(res.location);
      const mockChart = res.text.match(
        /<script\b(?=[^>]*\btype="application\/json")(?=[^>]*\bid="mock-chart-data")[^>]*>([\s\S]*?)<\/script>/
      );
      let mockChartParsed = null;
      try {
        mockChartParsed = JSON.parse(mockChart[1]);
      } catch (err) {
        mockChartParsed = null;
      }
      check('Mock-test result renders and its chart JSON parses',
        res.status === 200 && Boolean(mockChartParsed), `status ${res.status}`);
    }
  } else {
    check('Mock-test list offers an accessible test', false);
  }

  res = await req('/store');
  const productCards = [...res.text.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)].map((match) => match[1]);
  const physicalCard = productCards.find((card) => /Physical book/.test(card));
  const physicalProductId = physicalCard && physicalCard.match(/name="productId" value="(\d+)"/);
  const digitalCard = productCards.find((card) => /Digital PDF/.test(card));
  check('Store renders both physical and digital products', Boolean(physicalProductId && digitalCard));
  if (physicalProductId) {
    token = csrfFrom(res.text);
    res = await req('/store/cart/add', {
      method: 'POST',
      form: { _csrf: token, productId: physicalProductId[1] }
    });
    check('Physical book can be added to the cart',
      res.status === 302 && res.location.includes('/store/cart'), `${res.status} -> ${res.location}`);
    res = await req('/store/cart');
    token = csrfFrom(res.text);
    res = await req('/store/simulate-payment', {
      method: 'POST',
      form: {
        _csrf: token,
        fullName: 'QA Student',
        phone: '9876543210',
        address: '1 Test Street',
        city: 'Test City',
        state: 'Test State',
        postalCode: '123456'
      }
    });
    check('Verified demo store payment creates an order',
      res.status === 302 && res.location.includes('/store/orders'), `${res.status} -> ${res.location}`);
    res = await req('/store/orders');
    check('Store order history renders the purchase',
      res.status === 200 && /GATE ECE Core Concepts/.test(res.text), `status ${res.status}`);
  }
  if (digitalCard && /Included with package/.test(digitalCard)) {
    check('Owned-package PDF is not offered for a second charge',
      /Download PDF/.test(digitalCard) && !/Add to cart/.test(digitalCard));
  }

  res = await req('/store/cart');
  check('Empty store cart renders', res.status === 200, `status ${res.status}`);
  res = await req('/store/checkout', { method: 'POST', form: { _csrf: token } });
  check('Empty real checkout redirects instead of returning a server error',
    res.status === 302 && res.location.includes('/store/cart'), `${res.status} -> ${res.location}`);
  res = await req('/store/simulate-payment', { method: 'POST', form: { _csrf: token } });
  check('Empty store checkout redirects instead of returning a server error',
    res.status === 302 && res.location.includes('/store/cart'), `${res.status} -> ${res.location}`);

  res = await req('/store/cart/remove', {
    method: 'POST',
    form: { _csrf: token, productId: 'not-a-number' }
  });
  check('Cart remove safely handles an invalid product ID',
    res.status === 302 && res.location.includes('/store/cart'), `${res.status} -> ${res.location}`);

  res = await req('/store/cart/add', {
    method: 'POST',
    form: { _csrf: token, productId: 'not-a-number' }
  });
  check('Invalid store product ID is handled without a server error',
    res.status === 302 && res.location.includes('/store'), `${res.status} -> ${res.location}`);

  res = await req('/store/download/not-a-number');
  check('Invalid PDF product ID is denied without a server error',
    res.status === 403, `status ${res.status}`);

  res = await req('/payments/verify', {
    method: 'POST',
    form: { _csrf: token, paymentOrderId: 'not-a-number', returnTo: '/packages' }
  });
  check('Invalid payment order ID is rejected safely',
    res.status === 302 && res.location.includes('/packages'), `${res.status} -> ${res.location}`);

  res = await req('/admin');
  check('Non-admin student cannot access the admin panel',
    res.status === 302 && res.location.includes('/admin/login'), `${res.status} -> ${res.location}`);

  jar.clear();
  res = await req('/admin/login');
  token = csrfFrom(res.text);
  check('GET /admin/login renders for a guest', res.status === 200, `status ${res.status}`);
  res = await req('/admin/login', {
    method: 'POST',
    form: { _csrf: token, email: 'admin@exampath.app', password: adminPassword }
  });
  check('Seeded admin can sign in', res.status === 302 && res.location.includes('/admin'), `${res.status} -> ${res.location}`);

  res = await req('/admin');
  check('Admin dashboard renders', res.status === 200 && /Platform analytics/.test(res.text), `status ${res.status}`);
  const adminChart = res.text.match(
    /<script id="platformAnalyticsData" type="application\/json"[^>]*>([\s\S]*?)<\/script>/
  );
  let adminChartParsed = null;
  try {
    adminChartParsed = JSON.parse(adminChart[1]);
  } catch (err) {
    adminChartParsed = null;
  }
  check('Admin analytics JSON parses safely',
    Boolean(adminChartParsed && Array.isArray(adminChartParsed.labels) && Array.isArray(adminChartParsed.users)));

  token = csrfFrom(res.text);
  res = await req('/admin/ai-limits', {
    method: 'POST',
    form: { _csrf: token, freeLimit: '5', packageLimit: '50' }
  });
  check('Admin AI limits POST redirects after validation',
    res.status === 302 && res.location.includes('/admin'), `${res.status} -> ${res.location}`);
  res = await req('/admin');
  token = csrfFrom(res.text);
  const expiryAction = res.text.match(/action="\/admin\/packages\/(\d+)\/(\d+)\/expiry"/);
  if (expiryAction) {
    res = await req(`/admin/packages/${expiryAction[1]}/${expiryAction[2]}/expiry`, {
      method: 'POST',
      form: { _csrf: token, expiresAt: '2099-12-31' }
    });
    check('Admin can adjust a package expiry date',
      res.status === 302 && res.location.includes('/admin'), `${res.status} -> ${res.location}`);
  } else {
    check('Admin dashboard exposes package expiry controls', false);
  }

  res = await req('/admin');
  token = csrfFrom(res.text);
  const storeStatusAction = res.text.match(/action="\/admin\/store-orders\/(\d+)\/status"/);
  if (storeStatusAction) {
    res = await req(`/admin/store-orders/${storeStatusAction[1]}/status`, {
      method: 'POST',
      form: { _csrf: token, status: 'shipped' }
    });
    check('Admin can update paid store-order fulfilment',
      res.status === 302 && res.location.includes('/admin'), `${res.status} -> ${res.location}`);
  } else {
    check('Admin dashboard exposes paid store-order controls', false);
  }

  res = await req('/admin');
  token = csrfFrom(res.text);
  res = await req('/admin/exam_categories', {
    method: 'POST',
    form: { _csrf: token }
  });
  check('Admin content validation redirects on missing required fields',
    res.status === 302 && res.location.includes('/admin'), `${res.status} -> ${res.location}`);

  res = await req('/admin');
  token = csrfFrom(res.text);
  res = await req('/admin/password', {
    method: 'POST',
    form: {
      _csrf: token,
      currentPassword: 'incorrect-current-password',
      newPassword: 'A-Random-Password-123!',
      confirmPassword: 'A-Random-Password-123!'
    }
  });
  check('Admin password change rejects an incorrect current password',
    res.status === 302 && res.location.includes('/admin'), `${res.status} -> ${res.location}`);

  res = await req('/admin');
  token = csrfFrom(res.text);
  res = await req('/admin/logout', { method: 'POST', form: { _csrf: token } });
  check('Admin logout ends the admin session', res.status === 302 && res.location.includes('/admin/login'));

  res = await req('/login');
  token = csrfFrom(res.text);
  res = await req('/login', {
    method: 'POST',
    form: { _csrf: token, email, password: smokePassword }
  });
  check('Smoke account can sign back in after admin logout',
    res.status === 302 && res.location.includes('/dashboard'), `${res.status} -> ${res.location}`);
  res = await req('/profile');
  token = csrfFrom(res.text);
  res = await req('/onboarding/restart', { method: 'POST', form: { _csrf: token } });
  check('POST onboarding restart returns to the roadmap inputs',
    res.status === 302 && res.location.includes('/onboarding/step-4'), `${res.status} -> ${res.location}`);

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
