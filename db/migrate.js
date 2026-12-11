'use strict';
const fs = require('node:fs');
const path = require('node:path');

const reset = process.argv.includes('--reset');

if (reset) {
  const env = require('../config/env');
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
db.exec(schema);

const tables = db
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
  .all()
  .map((row) => row.name);

console.log(`Schema applied to ${db.name}`);
console.log(`${tables.length} tables: ${tables.join(', ')}`);
