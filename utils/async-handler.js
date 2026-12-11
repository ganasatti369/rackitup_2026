'use strict';

/** Express 4 does not catch rejected promises from async handlers. This does. */
module.exports = function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
