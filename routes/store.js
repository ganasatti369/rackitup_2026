'use strict';
const express = require('express');
const router = express.Router();
const db = require('../db');
const env = require('../config/env');
const learningService = require('../services/learning-service');
const packageService = require('../services/package-service');
const paymentService = require('../services/payment-service');
const storeService = require('../services/store-service');
const { requireOnboarded } = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');
const { formatDate } = require('../utils/dates');

function cartFor(req) {
  if (!req.session.storeCart || typeof req.session.storeCart !== 'object') req.session.storeCart = {};
  return req.session.storeCart;
}

async function recommendationData(req) {
  const context = learningService.activeContext(req.user.id);
  const catalog = await storeService.storefrontProducts(context);
  const products = catalog.products.map((product) => ({
    ...product,
    included: storeService.isIncluded(req.user.id, product),
    purchased: product.product_type === 'digital_pdf' && storeService.purchasedProduct(req.user.id, product.id)
  }));
  return { context, products, catalogSource: catalog.source };
}

router.get('/', requireOnboarded, asyncHandler(async (req, res) => {
  const data = await recommendationData(req);
  const cartCount = storeService.cartProducts(req.user.id, cartFor(req))
    .reduce((count, item) => count + item.quantity, 0);
  res.render('store/index', { title: 'Study Store', ...data, cartCount });
}));

router.post('/cart/add', requireOnboarded, (req, res) => {
  const productId = Number(req.body.productId);
  const product = Number.isSafeInteger(productId) && productId > 0
    ? storeService.productById(productId)
    : null;
  if (!product || product.external_url) {
    req.session.flash = { type: 'warning', message: 'That product is no longer available.' };
    return res.redirect('/store');
  }
  if (storeService.isIncluded(req.user.id, product) ||
      (product.product_type === 'digital_pdf' && storeService.purchasedProduct(req.user.id, product.id))) {
    req.session.flash = { type: 'info', message: 'You already have access to this digital product.' };
    return res.redirect('/store');
  }
  const cart = cartFor(req);
  const current = Number(cart[product.id]) || 0;
  cart[product.id] = product.product_type === 'digital_pdf' ? 1 : Math.min(20, current + Math.max(1, Number(req.body.quantity) || 1));
  req.session.flash = { type: 'success', message: `${product.title} added to your cart.` };
  return res.redirect('/store/cart');
});

router.get('/cart', requireOnboarded, (req, res) => {
  const items = storeService.cartProducts(req.user.id, cartFor(req));
  const total = items.reduce((sum, item) => sum + item.lineTotal, 0);
  res.render('store/cart', {
    title: 'Your cart',
    items,
    total,
    canSimulate: !env.isProd,
    hasPhysical: items.some((item) => item.product_type === 'physical_book')
  });
});

router.post('/cart/remove', requireOnboarded, (req, res) => {
  const cart = cartFor(req);
  delete cart[String(Number(req.body.productId))];
  req.session.flash = { type: 'info', message: 'Product removed from cart.' };
  return res.redirect('/store/cart');
});

function addressFrom(body) {
  return {
    fullName: String(body.fullName || '').trim().slice(0, 100),
    phone: String(body.phone || '').trim().slice(0, 30),
    address: String(body.address || '').trim().slice(0, 300),
    city: String(body.city || '').trim().slice(0, 80),
    state: String(body.state || '').trim().slice(0, 80),
    postalCode: String(body.postalCode || '').trim().slice(0, 20)
  };
}

async function checkout(req, demo) {
  const items = storeService.cartProducts(req.user.id, cartFor(req));
  let orderData;
  try {
    orderData = storeService.makeStoreOrder(req.user.id, items, addressFrom(req.body));
  } catch (error) {
    if (error.code === 'INVALID_STORE_ORDER') {
      req.session.flash = { type: 'warning', message: error.message };
      return { paymentOrder: null, orderData: null };
    }
    throw error;
  }
  const create = demo ? paymentService.createDemoOrder : paymentService.createOrder;
  const paymentOrder = await create({
    userId: req.user.id,
    orderType: 'store',
    storeOrderId: orderData.id,
    amountInr: orderData.totalAmountInr
  });
  db.prepare('UPDATE store_orders SET payment_order_id = ? WHERE id = ? AND user_id = ?')
    .run(paymentOrder.id, orderData.id, req.user.id);
  req.session.storeCart = {};
  return { paymentOrder, orderData };
}

router.post('/checkout', requireOnboarded, asyncHandler(async (req, res) => {
  const { paymentOrder, orderData } = await checkout(req, false);
  if (!paymentOrder) return res.redirect('/store/cart');
  return res.render('payments/checkout', {
    title: 'Secure checkout',
    order: paymentOrder,
    label: `Study Store order #${orderData.id}`,
    returnTo: '/store/orders'
  });
}));

router.post('/simulate-payment', requireOnboarded, (req, res, next) => {
  if (env.isProd) {
    const error = new Error('Payment simulation is available only in non-production environments.');
    error.status = 404;
    return next(error);
  }
  asyncHandler(async (request, response) => {
    const { paymentOrder, orderData } = await checkout(request, true);
    if (!paymentOrder) return response.redirect('/store/cart');
    paymentService.simulatePayment(paymentOrder.id, request.user.id);
    request.session.flash = { type: 'success', message: `Order #${orderData.id} payment verified for the demo.` };
    return response.redirect('/store/orders');
  })(req, res, next);
});

router.get('/orders', requireOnboarded, (req, res) => {
  const rows = storeService.orderHistory(req.user.id);
  const orders = [...new Map(rows.map((row) => [row.id, {
    ...row,
    prettyDate: formatDate(String(row.created_at).slice(0, 10)),
    items: rows.filter((item) => item.id === row.id)
  }])).values()];
  res.render('store/orders', { title: 'My Store Orders', orders });
});

router.get('/download/:productId', requireOnboarded, (req, res, next) => {
  const productId = Number(req.params.productId);
  const product = Number.isSafeInteger(productId) && productId > 0
    ? storeService.productById(productId)
    : null;
  if (!storeService.canAccessDigital(req.user.id, product)) {
    const error = new Error('A verified purchase or active subject package is required to download this PDF.');
    error.status = 403;
    return next(error);
  }
  const download = storeService.downloadPath(product);
  const filename = `${product.title.replace(/[^a-z0-9_-]+/gi, '-').replace(/^-|-$/g, '') || 'study-resource'}.pdf`;
  if (download) return res.download(download, filename);
  const generated = storeService.generatePdf(product);
  if (!generated) {
    const error = new Error('The purchased PDF is not configured. Contact support for this product.');
    error.status = 404;
    return next(error);
  }
  res.type('application/pdf');
  res.set('Content-Disposition', `attachment; filename="${filename}"`);
  return res.send(generated);
});

module.exports = router;
