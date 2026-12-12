'use strict';
/**
 * Login/register email handling smoke test.
 *
 * Part 1 checks the seeded demo account in SQLite (row present + bcrypt hash valid).
 * Part 2 drives the real HTTP routes with an isolated cookie jar per attempt, so one
 * successful login never leaks into the next case.
 */
const bcrypt = require('bcryptjs');
const db = require('../db');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const DEMO_EMAIL = 'demo@exampath.app';
const DEMO_PASSWORD = process.env.DEMO_INITIAL_PASSWORD || 'Demo@1234';

let failures = 0;

function check(name, pass, detail = '') {
  if (!pass) failures += 1;
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${detail}]` : ''}`);
}

function makeClient() {
  const jar = new Map();
  const cookieHeader = () => [...jar].map(([k, v]) => `${k}=${v}`).join('; ');

  function absorb(res) {
    const list = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
    for (const raw of list) {
      const pair = raw.split(';')[0];
      const i = pair.indexOf('=');
      if (i > 0) jar.set(pair.slice(0, i), pair.slice(i + 1));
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
    const text = await res.text();
    return { status: res.status, location: res.headers.get('location'), text };
  }

  return { req, jar };
}

const tokenFrom = (html) => (html.match(/name="_csrf" value="([^"]+)"/) || [])[1] || '';

async function loginAttempt(client, email, password) {
  const page = await client.req('/login');
  const token = tokenFrom(page.text);
  return client.req('/login', { method: 'POST', form: { _csrf: token, email, password } });
}

async function main() {
  console.log(`Login check against ${BASE}\n`);

  /* ---------------------------------------------------------------- DB --- */
  const demoRow = db
    .prepare('SELECT id, email, password_hash FROM users WHERE LOWER(email) = LOWER(?)')
    .get(DEMO_EMAIL);

  check('demo account exists in SQLite', Boolean(demoRow), demoRow ? `id ${demoRow.id}` : 'missing');
  check(
    'demo password_hash is a bcrypt hash',
    Boolean(demoRow) && /^\$2[aby]\$/.test(demoRow.password_hash || ''),
    demoRow ? (demoRow.password_hash || '').slice(0, 7) : '-'
  );
  check(
    'bcrypt verifies the demo password',
    Boolean(demoRow) && bcrypt.compareSync(DEMO_PASSWORD, demoRow.password_hash),
    `password length ${DEMO_PASSWORD.length}`
  );

  /* ------------------------------------------------------------ markup --- */
  const guest = makeClient();
  const loginPage = await guest.req('/login');
  check('GET /login returns 200', loginPage.status === 200, `status ${loginPage.status}`);
  check('login email input uses type="email"', /<input type="email"[^>]*name="email"/.test(loginPage.text));
  check('login email input is named "email"', /name="email"/.test(loginPage.text));
  check('login email input renders a value attribute', /name="email" value="/.test(loginPage.text));

  /* ------------------------------------------------- demo login variants --- */
  const demoCases = [
    ['exact demo address', DEMO_EMAIL],
    ['demo with trailing and leading spaces', `   ${DEMO_EMAIL}   `],
    ['demo in uppercase', DEMO_EMAIL.toUpperCase()],
    ['demo in mixed case', 'Demo@ExamPath.App']
  ];

  for (const [label, email] of demoCases) {
    const client = makeClient();
    const res = await loginAttempt(client, email, DEMO_PASSWORD);
    check(
      `login succeeds: ${label}`,
      res.status === 302 && /\/dashboard/.test(res.location || ''),
      `${res.status} -> ${res.location}`
    );
  }

  /* --------------------------------------------------------- validation --- */
  const emptyClient = makeClient();
  const emptyPage = await emptyClient.req('/login');
  const emptyRes = await emptyClient.req('/login', {
    method: 'POST',
    form: { _csrf: tokenFrom(emptyPage.text), email: '', password: 'whatever' }
  });
  check('empty email returns 422', emptyRes.status === 422, `status ${emptyRes.status}`);
  check('empty email shows "Email is required"', /Email is required/.test(emptyRes.text));

  const badClient = makeClient();
  const badPage = await badClient.req('/login');
  const badRes = await badClient.req('/login', {
    method: 'POST',
    form: { _csrf: tokenFrom(badPage.text), email: 'not-an-email', password: 'whatever' }
  });
  check('malformed email returns 422', badRes.status === 422, `status ${badRes.status}`);
  check('malformed email shows "Enter a valid email address"', /Enter a valid email address/.test(badRes.text));

  const wrongClient = makeClient();
  const wrongRes = await loginAttempt(wrongClient, DEMO_EMAIL, 'WrongPassword1');
  check('wrong password returns 401', wrongRes.status === 401, `status ${wrongRes.status}`);

  /* ------------------------------------------------- register + relogin --- */
  const stamp = Date.now();
  const customEmail = `New.User.${stamp}@Example.com`;
  const customPassword = 'Demo@1234';

  const regClient = makeClient();
  const regPage = await regClient.req('/register');
  const regRes = await regClient.req('/register', {
    method: 'POST',
    form: {
      _csrf: tokenFrom(regPage.text),
      fullName: 'Case Test',
      email: `  ${customEmail}  `,
      mobile: '9876543211',
      password: customPassword,
      confirmPassword: customPassword
    }
  });
  check(
    'register accepts a .com address with spaces and mixed case',
    regRes.status === 302 && /\/onboarding\/step-1/.test(regRes.location || ''),
    `${regRes.status} -> ${regRes.location}`
  );

  const stored = db
    .prepare('SELECT email FROM users WHERE LOWER(email) = LOWER(?)')
    .get(customEmail);
  check(
    'registered email is stored lowercased with its dots intact',
    Boolean(stored) && stored.email === customEmail.toLowerCase(),
    stored ? stored.email : 'not found'
  );

  const customLogins = [
    ['exact registered address', customEmail.toLowerCase()],
    ['uppercase custom address', customEmail.toUpperCase()],
    ['custom address with trailing spaces', `${customEmail.toLowerCase()}   `]
  ];

  for (const [label, email] of customLogins) {
    const client = makeClient();
    const res = await loginAttempt(client, email, customPassword);
    check(
      `custom account login succeeds: ${label}`,
      res.status === 302 && /\/(onboarding|dashboard)/.test(res.location || ''),
      `${res.status} -> ${res.location}`
    );
  }

  /* -------------------------------------------------------- other TLDs --- */
  for (const tld of ['in', 'app']) {
    const email = `tld.${tld}.${stamp}@example${tld === 'app' ? '.app' : '.in'}`;
    const client = makeClient();
    const page = await client.req('/register');
    const res = await client.req('/register', {
      method: 'POST',
      form: {
        _csrf: tokenFrom(page.text),
        fullName: 'Tld Test',
        email,
        mobile: '9876543212',
        password: customPassword,
        confirmPassword: customPassword
      }
    });
    check(
      `register accepts a .${tld} domain`,
      res.status === 302,
      `${res.status} -> ${res.location}`
    );
  }

  console.log(failures === 0 ? '\nlogin email handling verified' : `\n${failures} failure(s)`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error('check crashed:', err);
  process.exit(1);
});
