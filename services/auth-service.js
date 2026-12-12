'use strict';
const bcrypt = require('bcryptjs');
const db = require('../db');

// Pure-JS bcryptjs runs roughly 3x slower than native bcrypt, so cost 10 here is
// about the same wall-clock work as native cost 12 and stays above the OWASP floor.
const BCRYPT_COST = 10;
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_COST);

// LOWER() on both sides makes the lookup case-insensitive regardless of how the
// address was typed or how the row happened to be stored. SQLite compares TEXT
// case-sensitively by default, so a plain `email = ?` would miss Demo@Exampath.App.
const findByEmail = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)');
const insertUser = db.prepare(
  'INSERT INTO users (full_name, email, mobile, password_hash) VALUES (?, ?, ?, ?)'
);
const insertPrefs = db.prepare(
  "INSERT INTO user_preferences (user_id, onboarding_step, onboarding_status) VALUES (?, 1, 'in_progress')"
);

const insertUserWithPrefs = db.transaction(({ fullName, email, mobile, password }) => {
  const hash = bcrypt.hashSync(password, BCRYPT_COST);
  const info = insertUser.run(fullName, email, mobile, hash);
  insertPrefs.run(info.lastInsertRowid);
  return info.lastInsertRowid;
});

function createUser({ fullName, email, mobile, password }) {
  const normalised = String(email).trim().toLowerCase();

  if (findByEmail.get(normalised)) {
    return { ok: false, field: 'email', message: 'An account with this email already exists.' };
  }

  try {
    const id = insertUserWithPrefs({ fullName, email: normalised, mobile, password });
    return { ok: true, user: { id, fullName, email: normalised } };
  } catch (err) {
    if (String(err.code || '').includes('SQLITE_CONSTRAINT')) {
      return { ok: false, field: 'email', message: 'An account with this email already exists.' };
    }
    throw err;
  }
}

function authenticate(email, password) {
  const row = findByEmail.get(String(email).trim().toLowerCase());

  // Always run a comparison so a missing account and a wrong password cost the same time.
  const hash = row ? row.password_hash : DUMMY_HASH;
  const matches = bcrypt.compareSync(String(password), hash);

  if (!row || !matches) {
    return { ok: false, message: 'Email or password is incorrect.' };
  }

  return { ok: true, user: { id: row.id, fullName: row.full_name, email: row.email } };
}

module.exports = { createUser, authenticate, BCRYPT_COST };
