'use strict';
/**
 * Re-hashes the seeded demo student and admin accounts to the passwords in .env.
 *
 * Use this when DEMO_INITIAL_PASSWORD / ADMIN_INITIAL_PASSWORD were added after the
 * accounts were first created (the seed only sets a password when it creates the
 * account). It touches nothing else - progress, plans and attempts are untouched.
 */
const bcrypt = require('bcryptjs');
const db = require('../db');
const env = require('../config/env');
const { BCRYPT_COST } = require('../services/auth-service');

const demo = env.demoInitialPassword;
const admin = env.adminInitialPassword;

if (!demo || !admin) {
  console.error('Set DEMO_INITIAL_PASSWORD and ADMIN_INITIAL_PASSWORD in .env first.');
  process.exit(1);
}

const demoRow = db.prepare('SELECT id FROM users WHERE email = ?').get('demo@exampath.app');
if (!demoRow) {
  console.error('No demo@exampath.app user found. Run "npm run seed" first.');
  process.exit(1);
}

db.prepare('UPDATE users SET password_hash = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
  bcrypt.hashSync(demo, BCRYPT_COST),
  demoRow.id
);
console.log('demo@exampath.app password reset from DEMO_INITIAL_PASSWORD');

const adminRow = db.prepare('SELECT id FROM admin_users WHERE email = ?').get('admin@exampath.app');
if (adminRow) {
  db.prepare('UPDATE admin_users SET password_hash = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
    bcrypt.hashSync(admin, BCRYPT_COST),
    adminRow.id
  );
  console.log('admin@exampath.app password reset from ADMIN_INITIAL_PASSWORD');
} else {
  console.log('No admin@exampath.app account found; skipped the admin reset.');
}
