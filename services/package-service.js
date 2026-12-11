'use strict';
const db = require('../db');
const { addDays, todayIso, daysBetween } = require('../utils/dates');

const PACKAGE_PRICE_INR = 100;
const PACKAGE_DURATION_DAYS = 90;

const activePackagesStmt = db.prepare(
  `SELECT up.id AS user_package_id, up.purchased_at, up.expires_at,
          p.id AS package_id, p.name AS package_name, p.price_inr, p.duration_days,
          s.id AS subject_id, s.name AS subject_name, s.weightage_percent
     FROM user_packages up
     JOIN subject_packages p ON p.id = up.package_id
     JOIN subjects s ON s.id = p.subject_id
    WHERE up.user_id = ? AND up.expires_at >= ?
    ORDER BY up.expires_at`
);

const branchPackagesStmt = db.prepare(
  `SELECT p.*, s.name AS subject_name, s.weightage_percent,
          (SELECT up.expires_at FROM user_packages up
            WHERE up.user_id = ? AND up.package_id = p.id AND up.expires_at >= ?) AS expires_at
     FROM subject_packages p
     JOIN subjects s ON s.id = p.subject_id
    WHERE s.branch_id = ? AND p.is_active = 1
    ORDER BY s.order_index, s.id`
);

const packageBySubjectStmt = db.prepare(
  `SELECT p.* FROM subject_packages p WHERE p.subject_id = ? AND p.is_active = 1`
);

function activePackages(userId) {
  return activePackagesStmt.all(userId, todayIso());
}

function unlockedSubjectIds(userId) {
  return new Set(activePackages(userId).map((row) => row.subject_id));
}

function branchPackages(userId, branchId) {
  if (!branchId) return [];
  return branchPackagesStmt.all(userId, todayIso(), branchId);
}

/**
 * Packages expiring within the next 7 days, split into the 7 / 3 / 1 day buckets
 * the dashboard banner uses. Anything already expired is excluded.
 */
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

/** Demo purchase: grants (or extends) the ₹100 subject package. */
const grantPackage = db.transaction((userId, subjectId) => {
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

  return { ...pkg, expiresAt };
});

module.exports = {
  PACKAGE_PRICE_INR,
  PACKAGE_DURATION_DAYS,
  activePackages,
  unlockedSubjectIds,
  branchPackages,
  expiringPackages,
  severityFor,
  grantPackage
};
