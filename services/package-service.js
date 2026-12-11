'use strict';
const db = require('../db');
const { addDays, todayIso, daysBetween } = require('../utils/dates');

const PACKAGE_PRICE_INR = 100;
const PACKAGE_DURATION_DAYS = 180;

const activePackagesStmt = db.prepare(
  `SELECT p.id AS package_id, p.name AS package_name, p.price_inr, p.duration_days,
          s.id AS subject_id, s.name AS subject_name, s.weightage_percent,
          MAX(
            COALESCE((SELECT MAX(up.expires_at) FROM user_packages up
                       WHERE up.user_id = ? AND up.package_id = p.id), ''),
            COALESCE((SELECT MAX(ag.expires_at) FROM access_grants ag
                       WHERE ag.user_id = ? AND ag.subject_id = p.subject_id), '')
          ) AS expires_at,
          (SELECT MAX(up.purchased_at) FROM user_packages up
            WHERE up.user_id = ? AND up.package_id = p.id) AS purchased_at
     FROM subject_packages p
     JOIN subjects s ON s.id = p.subject_id
    WHERE EXISTS (SELECT 1 FROM user_packages up
                   WHERE up.user_id = ? AND up.package_id = p.id AND up.expires_at >= ?)
       OR EXISTS (SELECT 1 FROM access_grants ag
                   WHERE ag.user_id = ? AND ag.subject_id = p.subject_id AND ag.expires_at >= ?)
    ORDER BY expires_at`
);

const branchPackagesStmt = db.prepare(
  `SELECT p.*, s.name AS subject_name, s.weightage_percent,
          (SELECT MAX(expires_at) FROM (
             SELECT up.expires_at FROM user_packages up
              WHERE up.user_id = ? AND up.package_id = p.id AND up.expires_at >= ?
             UNION ALL
             SELECT ag.expires_at FROM access_grants ag
              WHERE ag.user_id = ? AND ag.subject_id = p.subject_id AND ag.expires_at >= ?
           )) AS expires_at
     FROM subject_packages p
     JOIN subjects s ON s.id = p.subject_id
    WHERE s.branch_id = ? AND p.is_active = 1
    ORDER BY s.order_index, s.id`
);

const packageBySubjectStmt = db.prepare(
  `SELECT p.* FROM subject_packages p WHERE p.subject_id = ? AND p.is_active = 1`
);

function activePackages(userId) {
  const today = todayIso();
  return activePackagesStmt.all(userId, userId, userId, userId, today, userId, today);
}

function unlockedSubjectIds(userId) {
  return new Set(activePackages(userId).map((row) => row.subject_id));
}

function isSubjectUnlocked(userId, subjectId) {
  if (!subjectId) return false;
  const today = todayIso();
  return Boolean(db.prepare(
    `SELECT 1
       FROM subject_packages p
      WHERE p.subject_id = ? AND p.is_active = 1
        AND (
          EXISTS (SELECT 1 FROM user_packages up
                   WHERE up.user_id = ? AND up.package_id = p.id AND up.expires_at >= ?)
          OR EXISTS (SELECT 1 FROM access_grants ag
                      WHERE ag.user_id = ? AND ag.subject_id = p.subject_id AND ag.expires_at >= ?)
        )
      LIMIT 1`
  ).get(subjectId, userId, today, userId, today));
}

function branchPackages(userId, branchId) {
  if (!branchId) return [];
  const today = todayIso();
  return branchPackagesStmt.all(userId, today, userId, today, branchId);
}

function expiringPackages(userId, withinDays = 7) {
  const today = todayIso();
  return activePackages(userId)
    .map((row) => {
      const daysLeft = daysBetween(today, row.expires_at.slice(0, 10));
      return { ...row, daysLeft };
    })
    .filter((row) => row.daysLeft >= 0 && row.daysLeft <= withinDays)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

function severityFor(daysLeft) {
  if (daysLeft <= 1) return 'danger';
  if (daysLeft <= 3) return 'warning';
  return 'info';
}

/** Adds a paid entitlement only after the payment service verifies its signature. */
const grantVerifiedPackage = db.transaction((userId, subjectId, paymentId = null, source = 'payment') => {
  const pkg = packageBySubjectStmt.get(subjectId);
  if (!pkg) return null;

  const expiresAt = addDays(todayIso(), pkg.duration_days);
  db.prepare(
    `INSERT INTO user_packages (user_id, package_id, purchased_at, expires_at)
     VALUES (?, ?, datetime('now'), ?)
     ON CONFLICT(user_id, package_id) DO UPDATE SET
       purchased_at = datetime('now'),
       expires_at = excluded.expires_at`
  ).run(userId, pkg.id, expiresAt);
  db.prepare(
    `INSERT INTO access_grants (user_id, subject_id, payment_id, source, expires_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(userId, subjectId, paymentId, source, expiresAt);

  return { ...pkg, expiresAt };
});

module.exports = {
  PACKAGE_PRICE_INR,
  PACKAGE_DURATION_DAYS,
  activePackages,
  unlockedSubjectIds,
  isSubjectUnlocked,
  branchPackages,
  expiringPackages,
  severityFor,
  grantVerifiedPackage
};
