'use strict';
const brand = require('../config/brand');

/**
 * Values every template can rely on. Mounted after the session and CSRF middleware.
 */
module.exports = function attachLocals(req, res, next) {
  res.locals.brand = brand;
  res.locals.currentUser = req.user || null;
  res.locals.currentPath = req.path;
  res.locals.flash = (req.session && req.session.flash) || null;
  if (req.session) delete req.session.flash;
  res.locals.errors = res.locals.errors || {};
  res.locals.old = res.locals.old || {};
  res.locals.title = brand.name;
  next();
};
