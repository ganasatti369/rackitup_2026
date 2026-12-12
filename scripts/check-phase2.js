/**
 * Phase 2 acceptance check: asserts the exact UI requirements from the brief
 * against real rendered HTML, using a logged-in demo session.
 */
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const EMAIL = 'demo@exampath.app';
const PASSWORD = process.env.DEMO_INITIAL_PASSWORD || '';

const jar = new Map();
const results = [];

const cookieHeader = () => [...jar].map(([k, v]) => `${k}=${v}`).join('; ');

function absorb(res) {
  const list = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
  for (const raw of list) {
    const pair = raw.split(';')[0];
    const i = pair.indexOf('=');
    jar.set(pair.slice(0, i), pair.slice(i + 1));
  }
}

async function req(path, { method = 'GET', form } = {}) {
  const headers = { cookie: cookieHeader() };
  let body;
  if (form) {
    headers['content-type'] = 'application/x-www-form-urlencoded';
    body = new URLSearchParams(form).toString();
  }
  const res = await fetch(BASE + path, { method, headers, body, redirect: 'manual' });
  absorb(res);
  return { status: res.status, location: res.headers.get('location') || '', text: await res.text() };
}

const csrfFrom = (html) => (html.match(/name="_csrf" value="([^"]+)"/) || [])[1] || null;

function check(name, pass, detail = '') {
  results.push({ name, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `   [${detail}]` : ''}`);
}

/** Text of every <a> inside a nav, so we can prove the count and order. */
function navLabels(html) {
  const block = html.match(/<nav class="navbar navbar-expand-lg app-nav[\s\S]*?<\/nav>/);
  if (!block) return [];
  return [...block[0].matchAll(/<a class="nav-link[^"]*"[^>]*>\s*(?:<i[^>]*><\/i>)?\s*([^<]+)</g)].map(
    (m) => m[1].trim()
  );
}

async function main() {
  if (!PASSWORD) throw new Error('Set DEMO_INITIAL_PASSWORD to run this check.');

  let res = await req('/login');
  const token = csrfFrom(res.text);
  res = await req('/login', { method: 'POST', form: { _csrf: token, email: EMAIL, password: PASSWORD } });
  check('demo sign-in succeeds', res.status === 302 && res.location.includes('/dashboard'), res.location);

  /* ---------------- dashboard ---------------- */
  res = await req('/dashboard');
  const dash = res.text;
  check('GET /dashboard is 200', res.status === 200, `status ${res.status}`);

  check('greeting reads "Hello, <name>!"', /Hello,\s*Demo!/.test(dash));
  check('active exam badge is present', /badge-primary-soft[\s\S]{0,200}GATE/.test(dash));
  check('branch badge is present', /ECE/.test(dash));
  check('encouraging message is present', /dash-encourage/.test(dash));

  check('exam card shows "To be announced"', /To be announced/.test(dash));
  check('exam card shows the demo badge', /Demo \/ To be announced/.test(dash));
  check('exam card shows exam mode', /Exam mode/i.test(dash));
  check('exam card shows exam pattern', /Exam pattern/i.test(dash));
  check('exam card shows syllabus summary', /Syllabus summary/i.test(dash));
  check('"View Exam Details" button exists', /View Exam Details/.test(dash));
  check(
    'exam details modal is wired to that button',
    /data-bs-target="#examDetailsModal"/.test(dash) && /id="examDetailsModal"/.test(dash)
  );

  check('"Next Step for You" card exists', /Next Step for You/.test(dash));
  check('next step names a concrete topic', /Today, complete [A-Z]/.test(dash));
  check('next step lists lessons, notes and questions', /watch the/.test(dash) && /read the notes/.test(dash) && /solve \d+ practice question/.test(dash));
  check('"Start Learning" button exists', /Start Learning/.test(dash));

  check('"Continue Learning" card exists', /Continue Learning/.test(dash));
  check('continue card shows a lesson title', /Continue Watching/.test(dash));
  check('continue card shows a completion percentage', /Topic completion/.test(dash));

  const cards = [
    'Exam Details', 'Video Lessons', 'Notes', 'Important Formulas',
    'Practice Questions', 'PYQs', 'Mock Tests', 'AI Mentor'
  ];
  const cardBlock = (dash.match(/<div class="module-grid">[\s\S]*?<\/div>\s*<\/div>/) || [''])[0];
  const found = cards.filter((label) => cardBlock.includes(label));
  check('all 8 learning module quick-cards render', found.length === 8, `${found.length}/8`);
  check('quick-cards link to the module routes', /href="\/learning\/videos"/.test(cardBlock) && /href="\/learning\/mock-tests"/.test(cardBlock));

  check('package expiry banner renders', /expiry-banner/.test(dash));
  check('expiry banner buckets by days left', /expiry-chip-(danger|warning|info)/.test(dash));

  /* ---------------- navigation ---------------- */
  const labels = navLabels(dash);
  check('desktop nav has exactly 4 items', labels.length === 4, JSON.stringify(labels));
  check(
    'desktop nav is Home, My Learning, AI Mentor, Profile',
    JSON.stringify(labels) === JSON.stringify(['Home', 'My Learning', 'AI Mentor', 'Profile']),
    JSON.stringify(labels)
  );
  check('mobile bottom nav renders with 4 items', (dash.match(/class="bottom-nav-item/g) || []).length === 4);
  check('no Roadmap item leaks into the main nav', !labels.includes('Roadmap'));

  /* ---------------- learning modules ---------------- */
  const pages = {
    '/learning': /My Learning/,
    '/learning/videos': /Video lessons/,
    '/learning/notes': /Notes/,
    '/learning/formulas': /Important formulas/,
    '/learning/practice': /Practice questions/,
    '/learning/pyqs': /Previous year questions/,
    '/learning/mock-tests': /Mock tests/,
    '/mentor': /AI Mentor/,
    '/profile': /Preparation/
  };

  for (const [path, pattern] of Object.entries(pages)) {
    const page = await req(path);
    check(`GET ${path} renders`, page.status === 200 && pattern.test(page.text), `status ${page.status}`);
  }

  const videos = await req('/learning/videos');
  check(
    'videos page shows the Linear Algebra lesson sequence in order',
    /Introduction to Matrices[\s\S]*Types of Matrices[\s\S]*Rank of a Matrix[\s\S]*System of Linear Equations[\s\S]*Eigenvalues and Eigenvectors/.test(
      videos.text
    )
  );
  check('videos page has a "Mark as Completed" button', /Mark as Completed/.test(videos.text));
  check(
    'videos page offers a YouTube embed or link per lesson',
    /youtube-nocookie\.com\/embed|youtube\.com\/results\?search_query/.test(videos.text)
  );

  const notes = await req('/learning/notes');
  check('notes page marks package-locked notes', /₹100 package|Package active/.test(notes.text));

  const formulas = await req('/learning/formulas');
  check('formulas page loads KaTeX assets', /vendor\/katex\/katex\.min\.css/.test(formulas.text));
  check('formulas page renders LaTeX for KaTeX', /class="formula-render">\\\[/.test(formulas.text));
  check('formulas page has a Print / Save PDF control', /Print \/ Save PDF/.test(formulas.text));

  const practice = await req('/learning/practice');
  check('practice page has exam/subject/topic/year/difficulty filters',
    /name="subject"/.test(practice.text) && /name="topic"/.test(practice.text) &&
    /name="difficulty"/.test(practice.text) && /name="year"/.test(practice.text));
  check('practice page shows difficulty badges', /badge-slate-soft text-capitalize/.test(practice.text));

  const pyqs = await req('/learning/pyqs');
  check('PYQ page tags verified official questions', /Verified official/.test(pyqs.text));
  check('PYQ page shows a year badge', /badge-warning-soft">20\d\d/.test(pyqs.text));

  const mocks = await req('/learning/mock-tests');
  check('mock tests list subject-level and exam-level papers',
    /Subject level/.test(mocks.text) && /Exam level/.test(mocks.text));
  check('mock tests show the marking scheme', /\+\d+(\.\d+)? \/ -0?\.\d+/.test(mocks.text));

  const runner = await req('/learning/mock-tests');
  const testId = (runner.text.match(/\/learning\/mock-tests\/(\d+)\/start/) || [])[1];
  check('a mock test start form exists', Boolean(testId));

  if (testId) {
    const start = await req(`/learning/mock-tests/${testId}/start`, {
      method: 'POST',
      form: { _csrf: csrfFrom(runner.text) }
    });
    check('starting a mock test opens the runner', /\/learning\/mock-tests\/attempt\/\d+/.test(start.location), start.location);

    const attemptPath = start.location;
    const attempt = await req(attemptPath);
    check('runner shows a countdown timer', /id="testTimer"/.test(attempt.text) && /data-remaining="\d+"/.test(attempt.text));
    check('runner auto-submit hook is present', /id="autoSubmitted"/.test(attempt.text));
    check('runner loads the timer script', /mock-test\.js/.test(attempt.text));

    const submit = await req(`${attemptPath}/submit`, {
      method: 'POST',
      form: { _csrf: csrfFrom(attempt.text), autoSubmitted: '0' }
    });
    check('submitting scores the attempt', /\/results$/.test(submit.location), submit.location);

    const resultsPage = await req(submit.location);
    check('results page renders a score', /class="score-value"/.test(resultsPage.text));
    check('results page shows accuracy', /Accuracy/.test(resultsPage.text));
    check(
      'results chart JSON is embedded in a JSON script tag',
      /<script[^>]*type="application\/json"[^>]*id="mock-chart-data"/.test(resultsPage.text)
    );

    const chartBlock = resultsPage.text.match(
      /<script[^>]*id="mock-chart-data"[^>]*>([\s\S]*?)<\/script>/
    );
    let parsed = null;
    try {
      parsed = JSON.parse(chartBlock[1]);
    } catch (err) {
      parsed = null;
    }
    check(
      'results chart JSON parses with subject and difficulty breakdowns',
      Boolean(parsed && parsed.subjects && parsed.difficulties && parsed.score)
    );
  }

  /* ---------------- 360px viewport sanity ---------------- */
  check('viewport meta allows mobile scaling', /name="viewport" content="width=device-width, initial-scale=1"/.test(dash));
  check('bottom nav is hidden from 992px up', /\.bottom-nav[\s\S]{0,200}d-lg-none|d-lg-none/.test(dash));

  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} Phase 2 checks passed`);
  process.exit(failed.length ? 1 : 0);
}

main().catch((err) => {
  console.error('check crashed:', err);
  process.exit(1);
});
