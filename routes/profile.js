'use strict';
const express = require('express');
const router = express.Router();

const db = require('../db');
const learningService = require('../services/learning-service');
const packageService = require('../services/package-service');
const storeService = require('../services/store-service');
const quizService = require('../services/quiz-service');
const planService = require('../services/plan-service');
const { requireOnboarded } = require('../middleware/auth');
const { formatDate } = require('../utils/dates');

const userStmt = db.prepare('SELECT id, full_name, email, mobile, created_at FROM users WHERE id = ?');

const LANGUAGE_NAMES = { en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu' };

router.get('/', requireOnboarded, (req, res) => {
  const user = userStmt.get(req.user.id);
  const context = learningService.activeContext(req.user.id);
  const packages = packageService.activePackages(req.user.id);
  const unlocked = new Set(packages.map((row) => row.subject_id));
  const feed = learningService.lessonFeed(req.user.id, context.branchId);
  const practice = quizService.practiceStats(req.user.id);
  const storeRows = storeService.orderHistory(req.user.id);
  const storeOrders = [...new Map(storeRows.map((row) => [row.id, {
    ...row,
    items: storeRows.filter((item) => item.id === row.id)
  }])).values()];
  const purchaseHistory = db.prepare(
    `SELECT po.id, po.order_type, po.amount_inr, po.status, po.created_at,
            s.name AS subject_name, so.id AS store_order_id,
            so.status AS fulfillment_status, MAX(ag.expires_at) AS expires_at
       FROM payment_orders po
  LEFT JOIN subjects s ON s.id = po.subject_id
  LEFT JOIN payments payment ON payment.payment_order_id = po.id
  LEFT JOIN access_grants ag ON ag.payment_id = payment.id
  LEFT JOIN store_orders so ON so.id = po.store_order_id
      WHERE po.user_id = ?
      GROUP BY po.id
      ORDER BY po.id DESC`
  ).all(req.user.id);

  const mocks = db
    .prepare(
      `SELECT COUNT(*) AS attempts, AVG(accuracy) AS avg_accuracy
         FROM mock_test_attempts WHERE user_id = ? AND status = 'submitted'`
    )
    .get(req.user.id);

  res.render('profile', {
    title: 'Profile',
    user,
    prefs: req.prefs,
    context,
    packages: packages.map((row) => ({ ...row, prettyExpiry: formatDate(row.expires_at.slice(0, 10)) })),
    storeOrders,
    purchaseHistory,
    expiring: packageService.expiringPackages(req.user.id, 7),
    languageName: LANGUAGE_NAMES[(req.prefs && req.prefs.language) || 'en'] || 'English',
    plan: context.plan ? planService.planSummary(context.plan) : null,
    lessons: feed.stats,
    practice,
    mocks: {
      attempts: mocks.attempts || 0,
      averageAccuracy: mocks.avg_accuracy ? Math.round(mocks.avg_accuracy * 10) / 10 : 0
    },
    unlockedCount: unlocked.size
  });
});

module.exports = router;
