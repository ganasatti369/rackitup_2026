'use strict';
const db = require('../db');
const env = require('../config/env');
const authService = require('../services/auth-service');
const onboarding = require('../services/onboarding-service');
const planService = require('../services/plan-service');
const progressService = require('../services/progress-service');
const { addDays, todayIso } = require('../utils/dates');

const DEMO = {
  fullName: 'Demo Student',
  email: 'demo@exampath.app',
  mobile: '9876543210',
  password: env.demoInitialPassword
};

function findDemoUser() {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(DEMO.email) || null;
}

/**
 * Seeds the demo account with a finished onboarding and a live GATE ECE plan at
 * roughly one third complete, so the dashboard and charts have real data on boot.
 */
function seedDemoUser() {
  let user = findDemoUser();
  if (!user) {
    if (!DEMO.password) {
      throw new Error('Set DEMO_INITIAL_PASSWORD before seeding the demo student.');
    }
    const created = authService.createUser(DEMO);
    if (!created.ok) throw new Error(`Demo user seed failed: ${created.message}`);
    user = findDemoUser();
  }

  const exam = db.prepare("SELECT * FROM exams WHERE slug = 'gate'").get();
  if (!exam) throw new Error('Demo user seed failed: GATE exam missing. Seed content first.');

  const branch = db.prepare("SELECT * FROM exam_branches WHERE exam_id = ? AND code = 'ECE'").get(exam.id);
  if (!branch) throw new Error('Demo user seed failed: GATE ECE branch missing.');

  const targetDate = addDays(todayIso(), 180);
  const level = 'intermediate';
  const dailyHours = 4;

  onboarding.saveStep1(user.id, { language: 'en', educationCategory: 'Engineering' });
  onboarding.saveSelections(user.id, [{ examId: exam.id, branchId: branch.id }]);
  onboarding.savePlanInputs(user.id, { level, dailyHours, targetDate });

  let plan = planService.getActivePlan(user.id);
  let createdPlan = false;

  if (!plan) {
    const draft = planService.buildDraft(user.id, {
      examId: exam.id,
      branchId: branch.id,
      level,
      dailyHours,
      targetDate
    });
    planService.activatePlan(user.id, draft.planId);
    plan = planService.getActivePlan(user.id);
    createdPlan = true;
  }

  onboarding.completeOnboarding(user.id);

  // Three subject packages expiring in 7, 3 and 1 day, so the dashboard expiry
  // banner has one package in every warning bucket on a fresh seed.
  const packageRows = db
    .prepare(
      `SELECT p.id AS package_id, s.name AS subject_name
         FROM subject_packages p
         JOIN subjects s ON s.id = p.subject_id
        WHERE s.branch_id = ?
        ORDER BY s.order_index, s.id
        LIMIT 3`
    )
    .all(branch.id);

  const expiryOffsets = [7, 3, 1];
  const upsertPackage = db.prepare(
    `INSERT INTO user_packages (user_id, package_id, purchased_at, expires_at)
     VALUES (?, ?, datetime('now'), ?)
     ON CONFLICT(user_id, package_id) DO UPDATE SET expires_at = excluded.expires_at`
  );

  packageRows.forEach((row, index) => {
    upsertPackage.run(user.id, row.package_id, addDays(todayIso(), expiryOffsets[index] || 7));
  });

  // Progress is seeded once, when the plan is first created. Re-running the seed must
  // not keep ticking off more topics - that would drift the demo state every run.
  let marked = 0;
  if (createdPlan) {
    const nodes = planService
      .getNodes(plan.id)
      .filter((node) => node.node_type !== 'subject' && node.status !== 'completed');

    nodes.forEach((node, index) => {
      if (index % 3 === 0) {
        progressService.toggleNode(user.id, plan.id, node.id);
        marked += 1;
      }
    });
  }

  return { user, plan, marked, createdPlan };
}

module.exports = { seedDemoUser, DEMO };
