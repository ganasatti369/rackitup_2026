'use strict';
const brand = require('../config/brand');

/**
 * Error views are rendered from a middleware layer that may run before locals are
 * attached (a CSRF rejection, a session store failure). Every local the shared
 * partials need is therefore supplied explicitly here.
 */
function errorLocals(req, extra) {
  return {
    brand,
    csrfToken: (req.session && req.session.csrfToken) || '',
    currentUser: req.user || null,
    currentPath: req.path,
    flash: null,
    errors: {},
    old: {},
    ...extra
  };
}

function notFound(req, res) {
  res.status(404).render('errors/404', errorLocals(req, { title: 'Page not found' }));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const requestedStatus = Number(err && (err.status || err.statusCode));
  const status = Number.isInteger(requestedStatus) && requestedStatus >= 400 && requestedStatus <= 599
    ? requestedStatus
    : 500;
  if (status >= 500) console.error('[error]', err);
  if (res.headersSent) return next(err);

  const message =
    status === 403 && err.code === 'EBADCSRFTOKEN'
      ? 'Your form session expired. Go back, reload the page and submit again.'
      : status >= 500
        ? 'An unexpected error occurred. The server log has the details.'
        : err.message;

  return res.status(status).render(
    'errors/500',
    errorLocals(req, {
      title: status >= 500 ? 'Something went wrong' : 'Request blocked',
      status,
      message
    })
  );
}

module.exports = { notFound, errorHandler };
