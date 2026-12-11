'use strict';
const rateLimit = require('express-rate-limit');
const env = require('../config/env');

/** Tight in production, loose in development so repeated smoke runs are not throttled. */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isProd ? 10 : 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: 'Too many attempts. Please wait 15 minutes and try again.'
});

module.exports = { authLimiter };
