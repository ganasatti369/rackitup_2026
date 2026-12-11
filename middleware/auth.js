'use strict';
const db = require('../db');

const findUser = db.prepare('SELECT id, full_name, email FROM users WHERE id = ?');
const findPrefs = db.prepare('SELECT * FROM user_preferences WHERE user_id = ?');

/** Attaches req.user / req.prefs from the session. Runs on every request. */
function loadUser(req, res, next) {
  req.user = null;
  req.prefs = null;

  const sessionUser = req.session && req.session.user;
  if (sessionUser) {
    const row = findUser.get(sessionUser.id);
    if (!row) {
      delete req.session.user;
    } else {
      req.user = { id: row.id, fullName: row.full_name, email: row.email };
      req.prefs = findPrefs.get(row.id) || null;
    }
  }

  res.locals.currentUser = req.user;
  res.locals.prefs = req.prefs;
  next();
}

/** Where a signed-in user belongs right now. */
function destinationFor(prefs) {
  return prefs && prefs.onboarding_status === 'completed' ? '/dashboard' : '/onboarding';
}

function requireAuth(req, res, next) {
  if (req.user) return next();
  if (req.session) req.session.flash = { type: 'warning', message: 'Please sign in to continue.' };
  const target = encodeURIComponent(req.originalUrl || '/dashboard');
  return res.redirect(`/login?next=${target}`);
}

function requireGuest(req, res, next) {
  if (!req.user) return next();
  return res.redirect(destinationFor(req.prefs));
}

function requireOnboarded(req, res, next) {
  if (!req.user) return requireAuth(req, res, next);
  if (!req.prefs || req.prefs.onboarding_status !== 'completed') return res.redirect('/onboarding');
  return next();
}

/**
 * Guards one wizard step. Onboarded users are bounced to the dashboard; users who
 * have not reached `step` yet are sent back to the step they actually reached.
 */
function requireStep(step) {
  return function stepGuard(req, res, next) {
    if (!req.user) return requireAuth(req, res, next);
    const prefs = req.prefs;
    if (prefs && prefs.onboarding_status === 'completed') return res.redirect('/dashboard');
    const reached = prefs ? prefs.onboarding_step : 1;
    if (reached < step) return res.redirect(`/onboarding/step-${reached}`);
    return next();
  };
}

module.exports = { loadUser, requireAuth, requireGuest, requireOnboarded, requireStep, destinationFor };
