'use strict';
const crypto = require('node:crypto');
const express = require('express');
const router = express.Router();

const authService = require('../services/auth-service');
const { registerRules, loginRules, collectErrors } = require('../utils/validators');
const { requireGuest, destinationFor } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rate-limit');
const asyncHandler = require('../utils/async-handler');

/**
 * Replaces the session on login (session fixation defence) and issues a fresh
 * CSRF token, because the old one belonged to the pre-login session.
 */
function startSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.user = user;
      req.session.csrfToken = crypto.randomBytes(32).toString('hex');
      return req.session.save((saveErr) => (saveErr ? reject(saveErr) : resolve()));
    });
  });
}

function safeNext(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') ||
      value.includes('\\') || /[\u0000-\u001f]/.test(value)) {
    return null;
  }
  try {
    const url = new URL(value, 'https://exampath.invalid');
    if (url.origin !== 'https://exampath.invalid' || url.pathname.startsWith('//')) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

router.get('/register', requireGuest, (req, res) => {
  res.render('auth/register', { title: 'Create your account', errors: {}, old: {} });
});

router.post(
  '/register',
  requireGuest,
  authLimiter,
  registerRules,
  asyncHandler(async (req, res) => {
    const errors = collectErrors(req);
    const old = {
      fullName: req.body.fullName,
      email: req.body.email,
      mobile: req.body.mobile
    };

    if (Object.keys(errors).length > 0) {
      return res.status(422).render('auth/register', { title: 'Create your account', errors, old });
    }

    const result = authService.createUser({
      fullName: req.body.fullName,
      email: req.body.email,
      mobile: req.body.mobile,
      password: req.body.password
    });

    if (!result.ok) {
      return res.status(422).render('auth/register', {
        title: 'Create your account',
        errors: { [result.field]: { msg: result.message } },
        old
      });
    }

    await startSession(req, result.user);
    req.session.flash = { type: 'success', message: 'Account created. Let us personalise your preparation.' };
    return res.redirect('/onboarding/step-1');
  })
);

router.get('/login', requireGuest, (req, res) => {
  res.render('auth/login', {
    title: 'Sign in',
    errors: {},
    old: {},
    next: safeNext(req.query.next) || ''
  });
});

router.post(
  '/login',
  requireGuest,
  authLimiter,
  loginRules,
  asyncHandler(async (req, res) => {
    const errors = collectErrors(req);
    if (Object.keys(errors).length > 0) {
      return res.status(422).render('auth/login', {
        title: 'Sign in',
        errors,
        old: { email: req.body.email },
        next: safeNext(req.body.next) || ''
      });
    }

    const result = authService.authenticate(req.body.email, req.body.password);
    if (!result.ok) {
      return res.status(401).render('auth/login', {
        title: 'Sign in',
        errors: { password: { msg: result.message } },
        old: { email: req.body.email },
        next: safeNext(req.body.next) || ''
      });
    }

    await startSession(req, result.user);

    const prefs = require('../services/onboarding-service').getPrefs(result.user.id);
    const destination = safeNext(req.body.next) || destinationFor(prefs);

    req.session.flash = { type: 'success', message: `Welcome back, ${result.user.fullName.split(' ')[0]}.` };
    return res.redirect(destination);
  })
);

router.post('/logout', (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie('exampath.sid');
    return res.redirect('/login');
  });
});

module.exports = router;
