'use strict';
const packageService = require('../services/package-service');

function attachPackageAccess(req, res, next) {
  if (!req.user) {
    const error = new Error('Package access middleware requires an authenticated user.');
    error.status = 401;
    return next(error);
  }
  req.activeSubjectIds = packageService.unlockedSubjectIds(req.user.id);
  return next();
}

function requireSubjectPackage(resolveSubjectId) {
  return function subjectPackageGuard(req, res, next) {
    if (!req.user) {
      const error = new Error('A signed-in account is required.');
      error.status = 401;
      return next(error);
    }
    const subjectId = resolveSubjectId(req);
    if (!subjectId || packageService.isSubjectUnlocked(req.user.id, subjectId)) return next();
    req.session.flash = {
      type: 'warning',
      message: 'This subject resource requires an active 180-day package.'
    };
    return res.redirect('/packages');
  };
}

module.exports = { attachPackageAccess, requireSubjectPackage };
