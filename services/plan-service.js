'use strict';
const db = require('../db');
const { generatePlan } = require('./plan-generator');
const { buildCurriculum, getExamById, getBranch } = require('./exam-service');
const { todayIso } = require('../utils/dates');

const deleteDrafts = db.prepare(
  "DELETE FROM study_plans WHERE user_id = ? AND exam_id = ? AND status = 'draft'"
);
const insertPlan = db.prepare(
  `INSERT INTO study_plans
     (user_id, exam_id, branch_id, title, current_level, daily_study_hours, target_date,
      start_date, end_date, total_weeks, total_topics, required_hours, available_hours,
      feasibility, is_compressed, status, is_active)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);
const insertNode = db.prepare(
  `INSERT INTO roadmap_nodes
     (study_plan_id, node_type, topic_id, title, sequence_no, week_no, planned_date, estimated_hours, status)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
);
const deactivateAll = db.prepare('UPDATE study_plans SET is_active = 0 WHERE user_id = ?');
const activate = db.prepare(
  "UPDATE study_plans SET status = 'active', is_active = 1, updated_at = datetime('now') WHERE id = ? AND user_id = ?"
);
const activePlanStmt = db.prepare(
  `SELECT p.*, e.name AS exam_name, e.short_name AS exam_short_name, e.slug AS exam_slug,
          b.name AS branch_name, b.code AS branch_code
     FROM study_plans p
     JOIN exams e ON e.id = p.exam_id
LEFT JOIN exam_branches b ON b.id = p.branch_id
    WHERE p.user_id = ? AND p.is_active = 1
    ORDER BY p.id DESC
    LIMIT 1`
);
const draftPlanStmt = db.prepare(
  `SELECT p.*, e.name AS exam_name, b.name AS branch_name
     FROM study_plans p
     JOIN exams e ON e.id = p.exam_id
LEFT JOIN exam_branches b ON b.id = p.branch_id
    WHERE p.user_id = ? AND p.exam_id = ? AND p.status = 'draft'
    ORDER BY p.id DESC
    LIMIT 1`
);
const planByIdStmt = db.prepare('SELECT * FROM study_plans WHERE id = ? AND user_id = ?');
const nodesStmt = db.prepare(
  'SELECT * FROM roadmap_nodes WHERE study_plan_id = ? ORDER BY sequence_no, id'
);

/**
 * Builds (and persists) a draft plan. Re-running it replaces the previous draft
 * for the same exam, so step 4 can be submitted as often as the user likes.
 */
const buildDraft = db.transaction((userId, { examId, branchId, level, dailyHours, targetDate }) => {
  const exam = getExamById(examId);
  if (!exam) throw new Error('Exam not found');
  const branch = branchId ? getBranch(branchId) : null;

  const curriculum = buildCurriculum(branchId);
  if (curriculum.length === 0) throw new Error('This branch has no syllabus seeded yet.');

  const startDate = todayIso();
  const result = generatePlan({ curriculum, level, dailyHours, startDate, targetDate });

  deleteDrafts.run(userId, examId);

  const title = branch ? `${exam.name} - ${branch.name}` : exam.name;
  const info = insertPlan.run(
    userId,
    examId,
    branchId || null,
    title,
    level,
    dailyHours,
    targetDate,
    startDate,
    result.stats.endDate,
    result.stats.totalWeeks,
    result.stats.totalTopics,
    result.stats.totalHours,
    result.stats.availableHours,
    result.stats.feasibility,
    result.stats.isCompressed ? 1 : 0,
    'draft',
    0
  );

  const planId = Number(info.lastInsertRowid);
  for (const node of result.nodes) {
    insertNode.run(
      planId,
      node.nodeType,
      node.topicId,
      node.title,
      node.sequenceNo,
      node.weekNo,
      node.plannedDate,
      node.estimatedHours,
      'pending'
    );
  }

  return { planId, stats: result.stats, title };
});

/** Marks the draft plan as the user's active plan and retires any previous one. */
const activatePlan = db.transaction((userId, planId) => {
  deactivateAll.run(userId);
  activate.run(planId, userId);
});

const pausePlan = db.prepare(
  "UPDATE study_plans SET status = 'paused', is_active = 0, updated_at = datetime('now') WHERE id = ?"
);
const completedTopicIds = db.prepare(
  "SELECT topic_id FROM roadmap_nodes WHERE study_plan_id = ? AND node_type = 'topic' AND status = 'completed'"
);
const topicNodesOf = db.prepare(
  "SELECT id, topic_id FROM roadmap_nodes WHERE study_plan_id = ? AND node_type = 'topic'"
);

/**
 * Rebuilds the roadmap from the plan's stored inputs, carrying completed topics
 * forward so regenerating never throws away real progress.
 */
const regeneratePlan = db.transaction((userId, plan) => {
  const done = new Set(completedTopicIds.all(plan.id).map((row) => row.topic_id));

  const draft = buildDraft(userId, {
    examId: plan.exam_id,
    branchId: plan.branch_id,
    level: plan.current_level,
    dailyHours: plan.daily_study_hours,
    targetDate: plan.target_date
  });

  pausePlan.run(plan.id);
  activatePlan(userId, draft.planId);

  const progressService = require('./progress-service');
  for (const node of topicNodesOf.all(draft.planId)) {
    if (done.has(node.topic_id)) progressService.toggleNode(userId, draft.planId, node.id);
  }

  return draft;
});

function getActivePlan(userId) {
  return activePlanStmt.get(userId) || null;
}

function getDraftPlan(userId, examId) {
  return draftPlanStmt.get(userId, examId) || null;
}

function getPlan(userId, planId) {
  return planByIdStmt.get(planId, userId) || null;
}

function getNodes(planId) {
  return nodesStmt.all(planId);
}

/** Groups the flat node list into subject blocks for the roadmap view. */
function groupNodes(nodes) {
  const groups = [];
  let current = null;
  for (const node of nodes) {
    if (node.node_type === 'subject') {
      current = { subject: node, items: [] };
      groups.push(current);
    } else if (current) {
      current.items.push(node);
    }
  }
  return groups;
}

function planSummary(plan) {
  if (!plan) return null;
  const counts = db
    .prepare(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN node_type = 'topic' THEN 1 ELSE 0 END) AS topics,
         SUM(CASE WHEN node_type = 'milestone' THEN 1 ELSE 0 END) AS milestones,
         SUM(CASE WHEN node_type <> 'subject' AND status = 'completed' THEN 1 ELSE 0 END) AS completed
       FROM roadmap_nodes WHERE study_plan_id = ?`
    )
    .get(plan.id);

  return {
    ...plan,
    total_nodes: counts.total || 0,
    total_topics: counts.topics || 0,
    milestones: counts.milestones || 0,
    completed_nodes: counts.completed || 0
  };
}

module.exports = {
  buildDraft,
  activatePlan,
  regeneratePlan,
  getActivePlan,
  getDraftPlan,
  getPlan,
  getNodes,
  groupNodes,
  planSummary
};
