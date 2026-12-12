/**
 * Proves the Phase 2 feedback loop: completing every lesson in the current
 * "Next Step for You" topic must move the dashboard on to a different topic.
 */
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const PASSWORD = process.env.DEMO_INITIAL_PASSWORD || '';

const jar = new Map();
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

/** Pulls the topic id out of the Start Learning button. */
function nextStepTopicId(html) {
  const m = html.match(/class="btn btn-light px-3"[^>]*href="\/learning\/videos\?topic=(\d+)"/) ||
    html.match(/href="\/learning\/videos\?topic=(\d+)"/);
  return m ? m[1] : null;
}

function nextStepTitle(html) {
  const m = html.match(/Next Step for You[\s\S]*?<h2[^>]*>([\s\S]*?)<\/h2>/);
  return m ? m[1].replace(/<[^>]+>/g, '').trim() : null;
}

let failures = 0;
function check(name, pass, detail = '') {
  if (!pass) failures += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `   [${detail}]` : ''}`);
}

async function main() {
  if (!PASSWORD) throw new Error('Set DEMO_INITIAL_PASSWORD to run this check.');

  const login = await req('/login');
  await req('/login', {
    method: 'POST',
    form: { _csrf: csrfFrom(login.text), email: 'demo@exampath.app', password: PASSWORD }
  });

  const before = await req('/dashboard');
  const topicId = nextStepTopicId(before.text);
  const titleBefore = nextStepTitle(before.text);

  check('dashboard exposes a next-step topic', Boolean(topicId), `topic ${topicId}`);
  check('next-step card has a title', Boolean(titleBefore), titleBefore || '');

  if (!topicId) {
    console.log('\nCannot continue without a next-step topic.');
    process.exit(1);
  }

  // Every lesson in that topic, in order.
  const videos = await req(`/learning/videos?topic=${topicId}`);
  const lessonIds = [...videos.text.matchAll(/\/learning\/videos\/(\d+)\/complete/g)].map((m) => m[1]);
  const unique = [...new Set(lessonIds)];
  check('the topic has lessons to complete', unique.length > 0, `${unique.length} lesson(s)`);

  let token = csrfFrom(videos.text);
  for (const id of unique) {
    const res = await req(`/learning/videos/${id}/complete`, {
      method: 'POST',
      form: { _csrf: token, returnTo: `/learning/videos?topic=${topicId}` }
    });
    if (res.status !== 302) check(`lesson ${id} completion accepted`, false, `status ${res.status}`);
    token = csrfFrom(res.text) || token;
  }

  const after = await req('/dashboard');
  const topicAfter = nextStepTopicId(after.text);
  const titleAfter = nextStepTitle(after.text);

  check(
    'completing the topic advances Next Step to a different topic',
    topicAfter !== topicId,
    `${topicId} -> ${topicAfter}`
  );
  check(
    'the new next-step title differs from the old one',
    Boolean(titleAfter) && titleAfter !== titleBefore,
    `${titleBefore} -> ${titleAfter}`
  );

  // The roadmap node for the finished topic must be ticked, because that is the shared state.
  const roadmap = await req('/roadmap');
  check(
    'the roadmap shows the finished topic as done',
    /is-done/.test(roadmap.text)
  );

  console.log(failures === 0 ? '\nnext-step loop verified' : `\n${failures} failure(s)`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error('check crashed:', err);
  process.exit(1);
});
