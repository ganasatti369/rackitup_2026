'use strict';
const Database = require('better-sqlite3');
const db = new Database(':memory:');
const row = db.prepare('SELECT sqlite_version() AS v').get();
console.log('better-sqlite3 ok, SQLite ' + row.v);
db.close();
