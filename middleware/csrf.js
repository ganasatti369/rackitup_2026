'use strict';
const crypto = require('node:crypto');

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

/**
 * Synchronizer-token CSRF protection. `csurf` is deprecated; this is the
 * session-backed pattern it was replaced by.
 *
 * Forms send <input type="hidden" name="_csrf">; fetch() sends x-csrf-token.
 */
module.exports = function csrfProtection(req, res, next) {
  if (!req.session) return next(new Error('csrfProtection requires express-session'));

  if (!req.session.csrfToken) req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  res.locals.csrfToken = req.session.csrfToken;

  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  if (req.method === 'POST' && req.path === '/payments/razorpay/webhook') return next();

  const sent =
    (req.body && req.body._csrf) || req.get('x-csrf-token') || req.get('x-xsrf-token') || '';

  if (!safeEqual(sent, req.session.csrfToken)) {
    const err = new Error('Invalid or missing CSRF token');
    err.status = 403;
    err.code = 'EBADCSRFTOKEN';
    return next(err);
  }

  return next();
};
