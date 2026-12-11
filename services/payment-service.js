'use strict';
const crypto = require('node:crypto');
const db = require('../db');
const env = require('../config/env');
const packageService = require('./package-service');

function hmac(secret, value) {
  return crypto.createHmac('sha256', secret).update(value).digest('hex');
}

function signaturesMatch(expected, actual) {
  if (typeof actual !== 'string' || expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(actual));
}

function isDemoCredential(value) {
  const normalized = String(value || '').trim().toLowerCase();
  return !normalized ||
    /demo|dummy|placeholder|your[_ -]?key|replace[_ -]?me|change[_ -]?me/.test(normalized) ||
    /^test(?:_key(?:_id|_secret)?)?$/.test(normalized);
}

function hasRealRazorpayKeys() {
  return !isDemoCredential(env.razorpayKeyId) && !isDemoCredential(env.razorpayKeySecret);
}

async function createOrder({ userId, orderType, amountInr, subjectId = null, storeOrderId = null }) {
  if (!Number.isInteger(amountInr) || amountInr < 1) throw new Error('Payment amount must be a positive whole number.');
  if (!hasRealRazorpayKeys()) {
    return createDemoOrder({ userId, orderType, amountInr, subjectId, storeOrderId });
  }

  const receipt = `exampath_${userId}_${crypto.randomBytes(10).toString('hex')}`;
  const inserted = db.prepare(
    `INSERT INTO payment_orders (user_id, order_type, subject_id, store_order_id, amount_inr, receipt)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(userId, orderType, subjectId, storeOrderId, amountInr, receipt);
  const localOrderId = Number(inserted.lastInsertRowid);

  try {
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        authorization: `Basic ${Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString('base64')}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify({ amount: amountInr * 100, currency: 'INR', receipt }),
      signal: AbortSignal.timeout(12000)
    });
    const data = await response.json();
    if (!response.ok || !data.id) {
      throw new Error(data.error && data.error.description ? data.error.description : 'Razorpay rejected the order.');
    }

    db.prepare(
      `UPDATE payment_orders SET provider_order_id = ?, status = 'pending' WHERE id = ?`
    ).run(data.id, localOrderId);
    return {
      id: localOrderId,
      providerOrderId: data.id,
      provider: 'razorpay',
      amountInr,
      currency: data.currency || 'INR',
      keyId: env.razorpayKeyId
    };
  } catch (error) {
    db.prepare(`UPDATE payment_orders SET status = 'failed' WHERE id = ?`).run(localOrderId);
    throw error;
  }
}

function createDemoOrder({ userId, orderType, amountInr, subjectId = null, storeOrderId = null }) {
  const receipt = `demo_${userId}_${crypto.randomBytes(10).toString('hex')}`;
  let timestamp = Date.now();
  let providerOrderId = `order_demo_${timestamp}`;
  while (db.prepare('SELECT 1 FROM payment_orders WHERE provider_order_id = ?').get(providerOrderId)) {
    timestamp += 1;
    providerOrderId = `order_demo_${timestamp}`;
  }
  const result = db.prepare(
    `INSERT INTO payment_orders
       (user_id, order_type, subject_id, store_order_id, provider_order_id, amount_inr, receipt, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`
  ).run(userId, orderType, subjectId, storeOrderId, providerOrderId, amountInr, receipt);
  return {
    id: Number(result.lastInsertRowid),
    providerOrderId,
    order_id: providerOrderId,
    provider: 'demo_razorpay',
    amountInr,
    currency: 'INR',
    keyId: ''
  };
}

function ownedOrder(localOrderId, userId) {
  return db.prepare(
    'SELECT * FROM payment_orders WHERE id = ? AND user_id = ?'
  ).get(localOrderId, userId) || null;
}

const grantPayment = db.transaction((order, payment) => {
  const existing = db.prepare(
    'SELECT id FROM payments WHERE provider_payment_id = ?'
  ).get(payment.paymentId);
  if (existing) {
    if (order.status === 'paid') return { alreadyPaid: true, paymentId: existing.id };
    throw new Error('That payment ID has already been used.');
  }
  if (order.status === 'paid') return { alreadyPaid: true };
  if (Number(payment.amountInr) !== order.amount_inr || payment.currency !== order.currency) {
    throw new Error('Payment amount or currency does not match the order.');
  }

  const paymentResult = db.prepare(
    `INSERT INTO payments
       (payment_order_id, provider_payment_id, signature, amount_inr, currency, status, provider_payload)
     VALUES (?, ?, ?, ?, ?, 'captured', ?)`
  ).run(
    order.id,
    payment.paymentId,
    payment.signature,
    payment.amountInr,
    payment.currency,
    JSON.stringify(payment.payload || {})
  );
  const paymentId = Number(paymentResult.lastInsertRowid);
  db.prepare(
    `UPDATE payment_orders SET status = 'paid', verified_at = datetime('now') WHERE id = ?`
  ).run(order.id);

  if (order.order_type === 'package') {
    const granted = packageService.grantVerifiedPackage(order.user_id, order.subject_id, paymentId);
    if (!granted) throw new Error('The purchased subject package is no longer available.');
  } else {
    db.prepare(
      `UPDATE store_orders
          SET payment_status = 'paid', status = 'placed', updated_at = datetime('now')
        WHERE id = ? AND user_id = ?`
    ).run(order.store_order_id, order.user_id);
  }
  return { alreadyPaid: false, paymentId };
});

async function verifyCheckout({ localOrderId, userId, providerOrderId, paymentId, signature }) {
  if (!Number.isSafeInteger(localOrderId) || localOrderId < 1 ||
      typeof providerOrderId !== 'string' || !providerOrderId ||
      typeof paymentId !== 'string' || !paymentId ||
      typeof signature !== 'string' || !signature) {
    throw new Error('Payment verification details are invalid.');
  }
  const order = ownedOrder(localOrderId, userId);
  if (!order || order.provider_order_id !== providerOrderId) {
    throw new Error('Payment order was not found for this account.');
  }
  if (order.provider_order_id.startsWith('order_demo_')) {
    if (env.isProd) throw new Error('Demo payments are not available in production.');
    return simulatePayment(localOrderId, userId);
  }
  if (!env.razorpayKeySecret) throw new Error('Razorpay key secret is not configured.');

  const expected = hmac(env.razorpayKeySecret, `${providerOrderId}|${paymentId}`);
  if (!signaturesMatch(expected, signature)) throw new Error('Razorpay payment signature is invalid.');

  let response;
  let payment;
  try {
    response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: {
        authorization: `Basic ${Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString('base64')}`
      },
      signal: AbortSignal.timeout(12000)
    });
    payment = await response.json();
  } catch (error) {
    const unavailable = new Error(
      error.name === 'TimeoutError'
        ? 'Razorpay verification timed out. Please try again.'
        : 'Razorpay could not verify the payment. Please try again.'
    );
    unavailable.status = 503;
    throw unavailable;
  }
  if (!response.ok || !payment || payment.order_id !== providerOrderId || payment.status !== 'captured') {
    throw new Error('Razorpay has not confirmed a captured payment for this order.');
  }

  return grantPayment(order, {
    paymentId,
    signature,
    amountInr: Number(payment.amount) / 100,
    currency: payment.currency,
    payload: payment
  });
}

function verifyWebhook(rawBody, signature) {
  if (!env.razorpayWebhookSecret) throw new Error('Razorpay webhook secret is not configured.');
  if (!Buffer.isBuffer(rawBody) || !signature) throw new Error('Webhook signature or raw body is missing.');
  const expected = hmac(env.razorpayWebhookSecret, rawBody);
  if (!signaturesMatch(expected, signature)) throw new Error('Razorpay webhook signature is invalid.');
}

function processWebhook(payload, signature) {
  const entity = payload && payload.payload && payload.payload.payment && payload.payload.payment.entity;
  if (!entity || payload.event !== 'payment.captured') return { ignored: true };
  const order = db.prepare(
    'SELECT * FROM payment_orders WHERE provider_order_id = ?'
  ).get(entity.order_id);
  if (!order) throw new Error('Webhook refers to an unknown payment order.');

  return grantPayment(order, {
    paymentId: entity.id,
    signature,
    amountInr: Number(entity.amount) / 100,
    currency: entity.currency,
    payload: entity
  });
}

function simulatePayment(localOrderId, userId) {
  const order = ownedOrder(localOrderId, userId);
  if (!order || order.status === 'failed') throw new Error('Payment order is unavailable.');
  return grantPayment(order, {
    paymentId: `demo_payment_${crypto.randomUUID()}`,
    signature: 'demo-server-verified',
    amountInr: order.amount_inr,
    currency: order.currency,
    payload: { method: 'demo-simulation' }
  });
}

module.exports = {
  createOrder,
  createDemoOrder,
  hasRealRazorpayKeys,
  ownedOrder,
  verifyCheckout,
  verifyWebhook,
  processWebhook,
  simulatePayment
};
