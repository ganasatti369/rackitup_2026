'use strict';
const bcrypt = require('bcryptjs');
const crypto = require('node:crypto');
const express = require('express');
const router = express.Router();
const db = require('../db');
const { formatDate, isValidIsoDate } = require('../utils/dates');
const { authLimiter } = require('../middleware/rate-limit');
const asyncHandler = require('../utils/async-handler');

const entityDefinitions = {
  exam_categories: {
    label: 'Exam categories',
    table: 'exam_categories',
    fields: [
      ['slug', 'Slug', 'text', true], ['name', 'Name', 'text', true],
      ['short_name', 'Short name', 'text', true], ['description', 'Description', 'long'],
      ['icon', 'Bootstrap icon', 'text'], ['accent', 'Accent colour', 'text'],
      ['sort_order', 'Sort order', 'int'], ['is_active', 'Active', 'bool']
    ]
  },
  exams: {
    label: 'Exams',
    table: 'exams',
    fields: [
      ['category_id', 'Category ID', 'ref:exam_categories', true], ['slug', 'Slug', 'text', true],
      ['name', 'Name', 'text', true], ['short_name', 'Short name', 'text', true],
      ['description', 'Description', 'long'], ['eligibility', 'Eligibility', 'long'],
      ['exam_pattern', 'Exam pattern', 'long'], ['syllabus_summary', 'Syllabus summary', 'long'],
      ['exam_mode', 'Exam mode', 'text'], ['conducting_body', 'Conducting body', 'text'],
      ['exam_frequency', 'Exam frequency', 'text'], ['difficulty_level', 'Difficulty', 'text'],
      ['official_url', 'Official URL', 'text'], ['data_status', 'Data status', 'text'],
      ['is_active', 'Active', 'bool']
    ]
  },
  exam_branches: {
    label: 'Branches',
    table: 'exam_branches',
    fields: [
      ['exam_id', 'Exam ID', 'ref:exams', true], ['slug', 'Slug', 'text', true],
      ['code', 'Code', 'text', true], ['name', 'Name', 'text', true],
      ['description', 'Description', 'long'], ['data_status', 'Data status', 'text'],
      ['is_active', 'Active', 'bool']
    ]
  },
  subjects: {
    label: 'Subjects',
    table: 'subjects',
    fields: [
      ['branch_id', 'Branch ID', 'ref:exam_branches', true], ['name', 'Name', 'text', true],
      ['slug', 'Slug', 'text', true], ['weightage_percent', 'Weightage %', 'float'],
      ['order_index', 'Order', 'int']
    ]
  },
  topics: {
    label: 'Topics',
    table: 'topics',
    fields: [
      ['subject_id', 'Subject ID', 'ref:subjects', true], ['name', 'Name', 'text', true],
      ['slug', 'Slug', 'text', true], ['difficulty', 'Difficulty', 'text', true],
      ['est_hours', 'Estimated hours', 'float'], ['is_high_weightage', 'High weightage', 'bool'],
      ['order_index', 'Order', 'int']
    ]
  },
  subtopics: {
    label: 'Subtopics',
    table: 'subtopics',
    fields: [
      ['topic_id', 'Topic ID', 'ref:topics', true], ['name', 'Name', 'text', true],
      ['est_minutes', 'Estimated minutes', 'int'], ['order_index', 'Order', 'int']
    ]
  },
  lessons: {
    label: 'YouTube video lessons',
    table: 'lessons',
    fields: [
      ['topic_id', 'Topic ID', 'ref:topics', true], ['title', 'Title', 'text', true],
      ['description', 'Description', 'long'], ['youtube_id', 'YouTube video ID', 'text'],
      ['duration_minutes', 'Duration minutes', 'int'], ['order_index', 'Order', 'int'],
      ['is_free', 'Free', 'bool']
    ]
  },
  notes: {
    label: 'Notes',
    table: 'notes',
    fields: [
      ['topic_id', 'Topic ID', 'ref:topics', true], ['title', 'Title', 'text', true],
      ['summary', 'Summary', 'long'], ['body', 'Body', 'long'],
      ['is_premium', 'Premium', 'bool'], ['is_verified', 'Verified', 'bool'],
      ['order_index', 'Order', 'int']
    ]
  },
  formulas: {
    label: 'Formulas',
    table: 'formulas',
    fields: [
      ['topic_id', 'Topic ID', 'ref:topics', true], ['title', 'Title', 'text', true],
      ['latex', 'LaTeX', 'long', true], ['note', 'Note', 'long'],
      ['is_verified', 'Verified', 'bool'], ['order_index', 'Order', 'int']
    ]
  },
  questions: {
    label: 'PYQs and practice questions',
    table: 'questions',
    fields: [
      ['exam_id', 'Exam ID', 'ref:exams', true], ['subject_id', 'Subject ID', 'ref:subjects'],
      ['topic_id', 'Topic ID', 'ref:topics'], ['source', 'Source: practice / pyq', 'text', true],
      ['year', 'Year', 'int'], ['question_type', 'Type: mcq / numerical', 'text', true],
      ['difficulty', 'Difficulty', 'text', true], ['question_text', 'Question', 'long', true],
      ['options', 'Options (JSON array)', 'long'], ['correct_index', 'Correct option index', 'int'],
      ['correct_value', 'Correct numerical value', 'float'], ['tolerance', 'Tolerance', 'float'],
      ['explanation', 'Explanation', 'long'], ['marks', 'Marks', 'float'],
      ['is_verified', 'Verified', 'bool'], ['is_active', 'Active', 'bool']
    ]
  },
  mock_tests: {
    label: 'Mock tests',
    table: 'mock_tests',
    fields: [
      ['exam_id', 'Exam ID', 'ref:exams', true], ['branch_id', 'Branch ID', 'ref:exam_branches'],
      ['subject_id', 'Subject ID', 'ref:subjects'], ['title', 'Title', 'text', true],
      ['test_type', 'Type: subject / exam', 'text', true], ['duration_minutes', 'Duration minutes', 'int'],
      ['positive_marks', 'Positive marks', 'float'], ['negative_marks', 'Negative marks', 'float'],
      ['difficulty', 'Difficulty', 'text'], ['description', 'Description', 'long'],
      ['is_demo', 'Demo', 'bool'], ['is_active', 'Active', 'bool']
    ]
  },
  mock_test_questions: {
    label: 'Mock test questions',
    table: 'mock_test_questions',
    fields: [
      ['mock_test_id', 'Mock test ID', 'ref:mock_tests', true],
      ['question_id', 'Question ID', 'ref:questions', true],
      ['order_index', 'Order', 'int']
    ]
  },
  store_products: {
    label: 'Study Store products',
    table: 'store_products',
    fields: [
      ['product_type', 'Type: physical_book / digital_pdf', 'text', true],
      ['subject_id', 'Subject ID', 'ref:subjects'], ['exam_id', 'Exam ID', 'ref:exams'],
      ['branch_id', 'Branch ID', 'ref:exam_branches'], ['title', 'Title', 'text', true],
      ['author', 'Author', 'text'], ['edition', 'Edition', 'text'],
      ['isbn', 'ISBN', 'text'], ['external_url', 'External reference URL', 'text'],
      ['description', 'Description', 'long'],
      ['cover_image', 'Cover image URL', 'text'], ['price_inr', 'Price INR', 'int'],
      ['preview_snippet', 'Digital preview', 'long'], ['download_content', 'PDF content', 'long'],
      ['download_path', 'PDF filename in data/store-files', 'text'],
      ['is_active', 'Active', 'bool']
    ]
  }
};

function adminFromSession(req) {
  const sessionAdmin = req.session && req.session.adminUser;
  return sessionAdmin
    ? db.prepare('SELECT id, email, role FROM admin_users WHERE id = ? AND is_active = 1').get(sessionAdmin.id)
    : null;
}

function requireRoles(...roles) {
  return function adminRoleGuard(req, res, next) {
    const admin = adminFromSession(req);
    if (!admin || !roles.includes(admin.role)) {
      if (req.session && req.session.adminUser) delete req.session.adminUser;
      return res.redirect('/admin/login');
    }
    req.adminUser = admin;
    return next();
  };
}

async function startAdminSession(req, admin) {
  await new Promise((resolve, reject) => {
    req.session.regenerate((error) => error ? reject(error) : resolve());
  });
  req.session.adminUser = { id: admin.id, email: admin.email };
  req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  await new Promise((resolve, reject) => {
    req.session.save((error) => error ? reject(error) : resolve());
  });
}

router.get('/login', (req, res) => {
  if (adminFromSession(req)) return res.redirect('/admin');
  return res.render('admin/login', { title: 'Admin sign in', errors: {} });
});

router.post('/login', authLimiter, asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const admin = db.prepare(
    'SELECT * FROM admin_users WHERE email = ? AND is_active = 1'
  ).get(email);
  if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
    return res.status(401).render('admin/login', {
      title: 'Admin sign in',
      errors: { credentials: 'Email or password is incorrect.' }
    });
  }
  await startAdminSession(req, admin);
  req.session.flash = { type: 'success', message: `Signed in as ${admin.role}.` };
  return res.redirect('/admin');
}));

router.post('/logout', requireRoles('admin', 'content_editor'), (req, res) => {
  delete req.session.adminUser;
  req.session.flash = { type: 'info', message: 'Admin session ended.' };
  return res.redirect('/admin/login');
});

router.post('/password', requireRoles('admin', 'content_editor'), asyncHandler(async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');
  const confirmPassword = String(req.body.confirmPassword || '');
  const admin = db.prepare('SELECT password_hash FROM admin_users WHERE id = ?').get(req.adminUser.id);
  if (!(await bcrypt.compare(currentPassword, admin.password_hash))) {
    req.session.flash = { type: 'danger', message: 'Current password is incorrect.' };
    return res.redirect('/admin');
  }
  if (newPassword.length < 12 || newPassword.length > 128 || newPassword !== confirmPassword) {
    req.session.flash = { type: 'danger', message: 'Use a matching new password of 12 to 128 characters.' };
    return res.redirect('/admin');
  }
  db.prepare(
    `UPDATE admin_users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(await bcrypt.hash(newPassword, 12), req.adminUser.id);
  req.session.flash = { type: 'success', message: 'Admin password updated.' };
  return res.redirect('/admin');
}));

function referenceOptions() {
  return {
    exam_categories: db.prepare('SELECT id, name FROM exam_categories ORDER BY sort_order, id').all(),
    exams: db.prepare('SELECT id, name FROM exams ORDER BY name, id').all(),
    exam_branches: db.prepare('SELECT id, name, code FROM exam_branches ORDER BY exam_id, name').all()
      .map((row) => ({ id: row.id, name: `${row.name} (${row.code})` })),
    subjects: db.prepare('SELECT id, name FROM subjects ORDER BY branch_id, order_index').all(),
    topics: db.prepare('SELECT id, name FROM topics ORDER BY subject_id, order_index').all(),
    mock_tests: db.prepare('SELECT id, title AS name FROM mock_tests ORDER BY id DESC LIMIT 200').all(),
    questions: db.prepare('SELECT id, substr(question_text, 1, 100) AS name FROM questions ORDER BY id DESC LIMIT 500').all()
  };
}

function fieldValue(req, field) {
  const [name, label, type, required] = field;
  const raw = req.body[name];
  if (type === 'bool') {
    if (req.body[name]) return 1;
    return !req.body.id && ['is_active', 'is_free'].includes(name) ? 1 : 0;
  }
  if (raw === undefined || String(raw).trim() === '') {
    if (required) throw new Error(`${label} is required.`);
    const defaults = {
      sort_order: 0, weightage_percent: 0, order_index: 0, est_hours: 4, est_minutes: 45,
      duration_minutes: 12, tolerance: 0, marks: 1, positive_marks: 1, negative_marks: 0.33,
      price_inr: 0, is_active: 1, is_free: 1
    };
    if (type.startsWith('ref:')) return null;
    if (['int', 'float'].includes(type)) {
      return Object.prototype.hasOwnProperty.call(defaults, name) ? defaults[name] : null;
    }
    return '';
  }
  const value = String(raw).trim();
  const maxLength = name === 'download_content' ? 100000 : (type === 'long' ? 10000 : 500);
  if (value.length > maxLength) throw new Error(`${label} is too long.`);
  if (type === 'int' || type.startsWith('ref:')) {
    const number = Number(value);
    if (!Number.isSafeInteger(number) || number < 0 || (name === 'price_inr' && number < 1)) {
      throw new Error(`${label} must be a positive whole number.`);
    }
    return number;
  }
  if (type === 'float') {
    const number = Number(value);
    if (!Number.isFinite(number)) throw new Error(`${label} must be a valid number.`);
    return number;
  }
  if (name === 'options' && value) {
    let parsed;
    try { parsed = JSON.parse(value); } catch (error) {
      throw new Error('Options must be valid JSON.');
    }
    const allowedValues = {
      source: ['practice', 'pyq'],
      question_type: ['mcq', 'numerical'],
      difficulty: ['easy', 'medium', 'hard'],
      test_type: ['subject', 'exam'],
      product_type: ['physical_book', 'digital_pdf'],
      data_status: ['demo', 'verified']
    };
    if (allowedValues[name] && !allowedValues[name].includes(value)) {
      throw new Error(`${label} must be one of: ${allowedValues[name].join(', ')}.`);
    }
    if (!Array.isArray(parsed)) throw new Error('Options must be a JSON array.');
  }
  return value;
}

function editRows(entityName, editId) {
  const definition = entityDefinitions[entityName];
  const columns = ['id', ...definition.fields.map((field) => field[0])];
  const sqlColumns = columns.map((column) => `"${column}"`).join(', ');
  const rows = db.prepare(
    `SELECT ${sqlColumns} FROM "${definition.table}" ORDER BY id DESC LIMIT 50`
  ).all();
  return {
    ...definition,
    slug: entityName,
    rows,
    editing: editId ? rows.find((row) => row.id === editId) || null : null
  };
}

function dashboardData(admin, req) {
  const entities = Object.keys(entityDefinitions)
    .filter((name) => admin.role === 'admin' || name !== 'store_products')
    .map((name) => {
      const selected = typeof req.query.edit === 'string' ? req.query.edit.split(':') : [];
      const editId = selected[0] === name ? Number(selected[1]) : null;
      return editRows(name, editId);
    });
  const metrics = {
    students: db.prepare('SELECT COUNT(*) AS count FROM users').get().count,
    activePackages: db.prepare(
      `SELECT COUNT(DISTINCT user_id || ':' || subject_id) AS count FROM (
         SELECT up.user_id, p.subject_id, up.expires_at
           FROM user_packages up JOIN subject_packages p ON p.id = up.package_id
         UNION ALL
         SELECT user_id, subject_id, expires_at FROM access_grants
       ) WHERE expires_at >= date('now')`
    ).get().count,
    storeOrders: db.prepare('SELECT COUNT(*) AS count FROM store_orders').get().count,
    pendingOrders: db.prepare(
      "SELECT COUNT(*) AS count FROM payment_orders WHERE status = 'pending'"
    ).get().count
  };
  const chartData = {
    labels: db.prepare(
      `SELECT strftime('%Y-%m', created_at) AS month FROM users
        GROUP BY month ORDER BY month DESC LIMIT 12`
    ).all().map((row) => row.month).reverse(),
    users: [],
    packagePayments: []
  };
  chartData.users = chartData.labels.map((month) => db.prepare(
    `SELECT COUNT(*) AS count FROM users WHERE strftime('%Y-%m', created_at) = ?`
  ).get(month).count);
  chartData.packagePayments = chartData.labels.map((month) => db.prepare(
    `SELECT COUNT(*) AS count FROM payments p
       JOIN payment_orders o ON o.id = p.payment_order_id
      WHERE o.order_type = 'package' AND strftime('%Y-%m', p.verified_at) = ?`
  ).get(month).count);
  const chartDataJson = JSON.stringify(chartData)
    .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

  const limits = db.prepare('SELECT free_limit, package_limit FROM ai_config WHERE id = 1').get()
    || { free_limit: 5, package_limit: 50 };
  const purchases = admin.role === 'admin' ? db.prepare(
    `SELECT o.id AS payment_order_id, o.created_at, o.amount_inr, o.status,
            o.order_type, u.full_name, u.email, s.name AS subject_name,
            MAX(ag.expires_at) AS expires_at, o.user_id, o.subject_id
       FROM payment_orders o
       JOIN users u ON u.id = o.user_id
  LEFT JOIN subjects s ON s.id = o.subject_id
  LEFT JOIN access_grants ag ON ag.user_id = o.user_id AND ag.subject_id = o.subject_id
      GROUP BY o.id
      ORDER BY o.id DESC LIMIT 100`
  ).all() : [];
  const packageGrants = admin.role === 'admin' ? db.prepare(
    `SELECT u.id AS user_id, u.full_name, u.email, s.id AS subject_id,
            s.name AS subject_name, MAX(grants.expires_at) AS expires_at
       FROM (
         SELECT user_id, package_id, expires_at FROM user_packages
         UNION ALL
         SELECT user_id, p.id AS package_id, ag.expires_at
           FROM access_grants ag JOIN subject_packages p ON p.subject_id = ag.subject_id
       ) grants
       JOIN users u ON u.id = grants.user_id
       JOIN subject_packages p ON p.id = grants.package_id
       JOIN subjects s ON s.id = p.subject_id
      GROUP BY u.id, s.id
      ORDER BY expires_at DESC LIMIT 100`
  ).all() : [];
  const storeOrders = admin.role === 'admin' ? db.prepare(
    `SELECT o.id, o.user_id, u.full_name, u.email, o.total_amount_inr,
            o.payment_status, o.status, o.created_at
       FROM store_orders o JOIN users u ON u.id = o.user_id
      ORDER BY o.id DESC LIMIT 100`
  ).all() : [];
  return {
    entities, metrics, chartDataJson, limits, purchases, packageGrants, storeOrders,
    references: referenceOptions()
  };
}

router.get('/', requireRoles('admin', 'content_editor'), (req, res) => {
  res.render('admin/index', {
    title: 'Admin panel',
    admin: req.adminUser,
    ...dashboardData(req.adminUser, req),
    today: new Date().toISOString().slice(0, 10),
    canManageStudents: req.adminUser.role === 'admin'
  });
});

router.post('/ai-limits', requireRoles('admin'), (req, res, next) => {
  const freeLimit = Number(req.body.freeLimit);
  const packageLimit = Number(req.body.packageLimit);
  if (!Number.isInteger(freeLimit) || freeLimit < 1 || freeLimit > 1000 ||
      !Number.isInteger(packageLimit) || packageLimit < 1 || packageLimit > 10000) {
    req.session.flash = { type: 'danger', message: 'Enter valid AI limits (free 1-1000, package 1-10000).' };
    return res.redirect('/admin');
  }
  try {
    db.prepare(
      `INSERT INTO ai_config (id, free_limit, package_limit) VALUES (1, ?, ?)
       ON CONFLICT(id) DO UPDATE SET free_limit = excluded.free_limit,
                                     package_limit = excluded.package_limit,
                                     updated_at = datetime('now')`
    ).run(freeLimit, packageLimit);
    req.session.flash = { type: 'success', message: 'AI doubt limits updated.' };
    return res.redirect('/admin');
  } catch (error) {
    return next(error);
  }
});

router.post('/packages/:userId/:subjectId/expiry', requireRoles('admin'), (req, res, next) => {
  const userId = Number(req.params.userId);
  const subjectId = Number(req.params.subjectId);
  const expiresAt = String(req.body.expiresAt || '');
  if (!Number.isSafeInteger(userId) || !Number.isSafeInteger(subjectId) || !isValidIsoDate(expiresAt)) {
    req.session.flash = { type: 'danger', message: 'Choose a valid user, subject and expiry date.' };
    return res.redirect('/admin');
  }
  try {
    const packageRow = db.prepare(
      'SELECT id FROM subject_packages WHERE subject_id = ?'
    ).get(subjectId);
    if (!packageRow) throw new Error('No package exists for that subject.');
    const legacy = db.prepare(
      `UPDATE user_packages SET expires_at = ?
        WHERE user_id = ? AND package_id = ?`
    ).run(expiresAt, userId, packageRow.id);
    const grants = db.prepare(
      `UPDATE access_grants SET expires_at = ?
        WHERE user_id = ? AND subject_id = ?`
    ).run(expiresAt, userId, subjectId);
    if (!legacy.changes && !grants.changes) throw new Error('No package purchase exists for that student and subject.');
    req.session.flash = { type: 'success', message: `Package expiry updated to ${formatDate(expiresAt)}.` };
    return res.redirect('/admin');
  } catch (error) {
    if (error.message.startsWith('No package') || error.message.startsWith('No package purchase')) {
      req.session.flash = { type: 'danger', message: error.message };
      return res.redirect('/admin');
    }
    return next(error);
  }
});

router.post('/store-orders/:orderId/status', requireRoles('admin'), (req, res, next) => {
  const statuses = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  const status = String(req.body.status || '');
  const orderId = Number(req.params.orderId);
  if (!Number.isSafeInteger(orderId) || !statuses.includes(status)) {
    req.session.flash = { type: 'danger', message: 'Choose a valid order status.' };
    return res.redirect('/admin');
  }
  try {
    const result = db.prepare(
      `UPDATE store_orders SET status = ?, updated_at = datetime('now')
        WHERE id = ? AND payment_status = 'paid'`
    ).run(status, orderId);
    if (!result.changes) throw new Error('Paid store order not found.');
    req.session.flash = { type: 'success', message: `Store order #${orderId} is now ${status}.` };
    return res.redirect('/admin');
  } catch (error) {
    if (error.message === 'Paid store order not found.') {
      req.session.flash = { type: 'danger', message: error.message };
      return res.redirect('/admin');
    }
    return next(error);
  }
});

router.post('/:entity', requireRoles('admin', 'content_editor'), (req, res, next) => {
  const definition = entityDefinitions[req.params.entity];
  if (!definition || (req.adminUser.role === 'content_editor' && req.params.entity === 'store_products')) {
    const error = new Error('This admin section is not available for your role.');
    error.status = 403;
    return next(error);
  }
  try {
    const values = definition.fields.map((field) => fieldValue(req, field));
    const id = Number(req.body.id);
    if (id) {
      const assignments = definition.fields.map((field) => `"${field[0]}" = ?`).join(', ');
      db.prepare(`UPDATE "${definition.table}" SET ${assignments} WHERE id = ?`).run(...values, id);
      req.session.flash = { type: 'success', message: `${definition.label} record #${id} updated.` };
    } else {
      const columns = definition.fields.map((field) => `"${field[0]}"`).join(', ');
      const placeholders = definition.fields.map(() => '?').join(', ');
      const result = db.prepare(
        `INSERT INTO "${definition.table}" (${columns}) VALUES (${placeholders})`
      ).run(...values);
      req.session.flash = { type: 'success', message: `${definition.label} record #${result.lastInsertRowid} created.` };
    }
    return res.redirect(`/admin#${req.params.entity}`);
  } catch (error) {
    if (error instanceof Error && (error.message.includes('required') || error.message.includes('must') ||
        error.message.includes('Options') || error.message.includes('too long'))) {
      req.session.flash = { type: 'danger', message: error.message };
      return res.redirect(`/admin#${req.params.entity}`);
    }
    return next(error);
  }
});

module.exports = router;
