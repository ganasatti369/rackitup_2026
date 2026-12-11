'use strict';
const express = require('express');
const router = express.Router();
const paymentService = require('../services/payment-service');
const { requireOnboarded } = require('../middleware/auth');

const verificationMessages = new Set([
  'Payment verification details are invalid.',
  'Payment order was not found for this account.',
  'Razorpay key secret is not configured.',
  'Razorpay payment signature is invalid.',
  'Razorpay has not confirmed a captured payment for this order.',
  'Razorpay verification timed out. Please try again.',
  'Razorpay could not verify the payment. Please try again.',
  'That payment ID has already been used.',
  'Payment amount or currency does not match the order.',
  'The purchased subject package is no longer available.'
]);

function safeReturnTo(value) {
  if (typeof value !== 'string' || value.startsWith('//')) return '/dashboard';
  return value.startsWith('/packages') || value.startsWith('/store') ? value : '/dashboard';
}

router.post('/verify', requireOnboarded, async (req, res, next) => {
  const returnTo = safeReturnTo(req.body.returnTo);
  const localOrderId = Number(req.body.paymentOrderId);
  if (!Number.isSafeInteger(localOrderId) || localOrderId < 1) {
    req.session.flash = { type: 'danger', message: 'Payment order was not found for this account.' };
    return res.redirect(returnTo);
  }
  try {
    await paymentService.verifyCheckout({
      localOrderId,
      userId: req.user.id,
      providerOrderId: req.body.razorpay_order_id,
      paymentId: req.body.razorpay_payment_id,
      signature: req.body.razorpay_signature
    });
    req.session.flash = { type: 'success', message: 'Payment verified. Your access is active.' };
    return res.redirect(returnTo);
  } catch (error) {
    const knownFailure = verificationMessages.has(error.message);
    if (!knownFailure) console.error('[payments] Verification failed:', error);
    req.session.flash = {
      type: 'danger',
      message: knownFailure
        ? error.message
        : 'Payment verification failed. Please try again or contact support.'
    };
    return res.redirect(returnTo);
  }
});

router.post('/razorpay/webhook', (req, res, next) => {
  try {
    const signature = req.get('x-razorpay-signature');
    paymentService.verifyWebhook(req.rawBody, signature);
    const result = paymentService.processWebhook(req.body, signature);
    return res.status(200).json({ received: true, ignored: Boolean(result.ignored) });
  } catch (error) {
    if (error.message.includes('signature') || error.message.includes('raw body')) {
      return res.status(400).json({ received: false, error: error.message });
    }
    return next(error);
  }
});

module.exports = router;
