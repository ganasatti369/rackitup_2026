'use strict';
const express = require('express');
const router = express.Router();
const env = require('../config/env');
const learningService = require('../services/learning-service');
const packageService = require('../services/package-service');
const paymentService = require('../services/payment-service');
const { requireOnboarded } = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');
const { formatDate } = require('../utils/dates');

router.get('/', requireOnboarded, (req, res) => {
  const context = learningService.activeContext(req.user.id);
  const packages = packageService.branchPackages(req.user.id, context.branchId).map((pkg) => ({
    ...pkg,
    prettyExpiry: pkg.expires_at ? formatDate(pkg.expires_at.slice(0, 10)) : null,
    owned: packageService.isSubjectUnlocked(req.user.id, pkg.subject_id)
  }));
  res.render('packages/index', {
    title: 'Subject packages',
    context,
    packages,
    canSimulate: !env.isProd
  });
});

router.post('/:subjectId/order', requireOnboarded, asyncHandler(async (req, res) => {
  const subjectId = Number(req.params.subjectId);
  const context = learningService.activeContext(req.user.id);
  const pkg = packageService.branchPackages(req.user.id, context.branchId)
    .find((item) => item.subject_id === subjectId);
  if (!pkg) {
    req.session.flash = { type: 'warning', message: 'That subject package is not available for your active branch.' };
    return res.redirect('/packages');
  }
  if (packageService.isSubjectUnlocked(req.user.id, subjectId)) {
    req.session.flash = { type: 'info', message: 'This subject package is already active.' };
    return res.redirect('/packages');
  }
  const order = await paymentService.createOrder({
    userId: req.user.id,
    orderType: 'package',
    subjectId,
    amountInr: pkg.price_inr
  });
  return res.render('payments/checkout', {
    title: 'Secure checkout',
    order,
    label: pkg.name,
    returnTo: '/packages'
  });
}));

router.post('/:subjectId/simulate', requireOnboarded, (req, res, next) => {
  if (env.isProd) {
    const error = new Error('Payment simulation is available only in non-production environments.');
    error.status = 404;
    return next(error);
  }
  const subjectId = Number(req.params.subjectId);
  const context = learningService.activeContext(req.user.id);
  const pkg = packageService.branchPackages(req.user.id, context.branchId)
    .find((item) => item.subject_id === subjectId);
  if (!pkg) {
    req.session.flash = { type: 'warning', message: 'That subject package is not available.' };
    return res.redirect('/packages');
  }
  if (packageService.isSubjectUnlocked(req.user.id, subjectId)) {
    req.session.flash = { type: 'info', message: 'This subject package is already active.' };
    return res.redirect('/packages');
  }
  try {
    const order = paymentService.createDemoOrder({
      userId: req.user.id,
      orderType: 'package',
      subjectId,
      amountInr: pkg.price_inr
    });
    paymentService.simulatePayment(order.id, req.user.id);
    req.session.flash = { type: 'success', message: `${pkg.name} is active for 180 days. Demo payment verified server-side.` };
    return res.redirect('/packages');
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
