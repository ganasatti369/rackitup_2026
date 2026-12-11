'use strict';
const session = require('express-session');

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Minimal express-session store on the same better-sqlite3 connection.
 * Avoids MemoryStore (leaks, and wipes sessions on every nodemon restart).
 */
module.exports = function createSessionStore(db) {
  const get = db.prepare('SELECT sess, expires FROM sessions WHERE sid = ?');
  const put = db.prepare(
    `INSERT INTO sessions (sid, sess, expires) VALUES (?, ?, ?)
     ON CONFLICT(sid) DO UPDATE SET sess = excluded.sess, expires = excluded.expires`
  );
  const del = db.prepare('DELETE FROM sessions WHERE sid = ?');
  const prune = db.prepare('DELETE FROM sessions WHERE expires < ?');

  class SqliteStore extends session.Store {
    constructor() {
      super();
      const timer = setInterval(() => {
        try {
          prune.run(Date.now());
        } catch (_) {
          /* pruning is best-effort */
        }
      }, 15 * 60 * 1000);
      if (timer.unref) timer.unref();
    }

    get(sid, cb) {
      try {
        const row = get.get(sid);
        if (!row) return cb(null, null);
        if (row.expires < Date.now()) {
          del.run(sid);
          return cb(null, null);
        }
        return cb(null, JSON.parse(row.sess));
      } catch (err) {
        return cb(err);
      }
    }

    set(sid, sess, cb) {
      try {
        const exp =
          sess && sess.cookie && sess.cookie.expires
            ? new Date(sess.cookie.expires).getTime()
            : Date.now() + WEEK_MS;
        put.run(sid, JSON.stringify(sess), exp);
        return cb(null);
      } catch (err) {
        return cb(err);
      }
    }

    touch(sid, sess, cb) {
      this.set(sid, sess, cb);
    }

    destroy(sid, cb) {
      try {
        del.run(sid);
        return cb(null);
      } catch (err) {
        return cb(err);
      }
    }

    clear(cb) {
      try {
        db.prepare('DELETE FROM sessions').run();
        return cb(null);
      } catch (err) {
        return cb(err);
      }
    }

    length(cb) {
      try {
        return cb(null, db.prepare('SELECT COUNT(*) AS c FROM sessions').get().c);
      } catch (err) {
        return cb(err);
      }
    }
  }

  return new SqliteStore();
};
