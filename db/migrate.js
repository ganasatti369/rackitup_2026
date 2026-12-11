'use strict';
const fs = require('node:fs');
const path = require('node:path');

const reset = process.argv.includes('--reset');

if (reset) {
  const env = require('../config/env');
  if (!env.demoInitialPassword || !env.adminInitialPassword) {
    throw new Error(
      'npm run reset requires DEMO_INITIAL_PASSWORD and ADMIN_INITIAL_PASSWORD in .env.'
    );
  }
  for (const suffix of ['', '-wal', '-shm']) {
    const file = env.dbFile + suffix;
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
      console.log(`Removed ${file}`);
    }
  }
}

const db = require('./index');
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

function ensureColumn(table, column, definition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!columns.some((item) => item.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

db.exec(schema);
ensureColumn('notes', 'is_verified', 'INTEGER NOT NULL DEFAULT 0');
ensureColumn('formulas', 'is_verified', 'INTEGER NOT NULL DEFAULT 0');
const aiUsageTable = db.prepare(
  "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'ai_usage'"
).get();
if (aiUsageTable) {
  const usageColumns = db.prepare('PRAGMA table_info(ai_usage)').all();
  if (!usageColumns.some((item) => item.name === 'usage_scope')) {
    db.transaction(() => {
      db.exec('ALTER TABLE ai_usage RENAME TO ai_usage_phase3_old');
      db.exec(
        `CREATE TABLE ai_usage (
           id INTEGER PRIMARY KEY AUTOINCREMENT,
           user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
           usage_date TEXT NOT NULL,
           usage_scope TEXT NOT NULL DEFAULT 'free',
           count INTEGER NOT NULL DEFAULT 0 CHECK (count >= 0),
           UNIQUE (user_id, usage_date, usage_scope)
         )`
      );
      db.exec(
        `INSERT INTO ai_usage (id, user_id, usage_date, usage_scope, count)
         SELECT id, user_id, usage_date, 'free', count FROM ai_usage_phase3_old`
      );
      db.exec('DROP TABLE ai_usage_phase3_old');
    })();
  }
}
ensureColumn('store_products', 'download_content', "TEXT NOT NULL DEFAULT ''");
ensureColumn('store_products', 'edition', "TEXT NOT NULL DEFAULT ''");
ensureColumn('store_products', 'isbn', "TEXT NOT NULL DEFAULT ''");
ensureColumn('store_products', 'external_url', "TEXT NOT NULL DEFAULT ''");
db.prepare('UPDATE subject_packages SET price_inr = 100, duration_days = 180').run();
db.prepare(
  `INSERT OR IGNORE INTO ai_config (id, free_limit, package_limit) VALUES (1, 5, 50)`
).run();
const verifyLegacyContent = db.transaction(() => {
  const marker = db.prepare(
    "SELECT 1 FROM phase3_migration_markers WHERE migration_key = 'verify-existing-learning-content'"
  ).get();
  if (marker) return;
  db.prepare('UPDATE notes SET is_verified = 1').run();
  db.prepare('UPDATE formulas SET is_verified = 1').run();
  db.prepare(
    "INSERT INTO phase3_migration_markers (migration_key) VALUES ('verify-existing-learning-content')"
  ).run();
});
verifyLegacyContent();

const tables = db
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
  .all()
  .map((row) => row.name);

console.log(`Schema applied to ${db.name}`);
console.log(`${tables.length} tables: ${tables.join(', ')}`);
