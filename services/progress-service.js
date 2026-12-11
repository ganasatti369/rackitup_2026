'use strict';
const db = require('../db');

const nodeStmt = db.prepare(
  'SELECT * FROM roadmap_nodes WHERE id = ? AND study_plan_id = ?'
);
const setNodeStatus = db.prepare(
  'UPDATE roadmap_nodes SET status = ?, completed_at = ? WHERE id = ?'
);
const upsertProgress = db.prepare(
  `INSERT INTO topic_progress (user_id, topic_id, study_plan_id, status, last_studied_at, updated_at)
   VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))
   ON CONFLICT(user_id, topic_id) DO UPDATE SET
     status = excluded.status,
     study_plan_id = excluded.study_plan_id,
     last_studied_at = excluded.last_studied_at,
     updated_at = excluded.updated_at`
);
const nodeCountsStmt = db.prepare(
  `SELECT COUNT(*) AS total,
          SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS done
     FROM roadmap_nodes
    WHERE study_plan_id = ? AND node_type = 'topic'`
);
const updatePlanProgress = db.prepare(
  "UPDATE study_plans SET progress_percent = ?, updated_at = datetime('now') WHERE id = ?"
);
const orderedNodes = db.prepare(
  'SELECT id, sequence_no FROM roadmap_nodes WHERE study_plan_id = ? ORDER BY sequence_no, id'
);
const swapSequence = db.prepare('UPDATE roadmap_nodes SET sequence_no = ? WHERE id = ?');

function recompute(planId) {
  const row = nodeCountsStmt.get(planId);
  const total = row.total || 0;
  const done = row.done || 0;
  const pct = total ? Math.round((done / total) * 1000) / 10 : 0;
  updatePlanProgress.run(pct, planId);
  return pct;
}

/**
 * Flips a node between pending and completed, mirrors the change into
 * topic_progress, and recomputes the plan percentage - all in one transaction.
 */
const toggleNode = db.transaction((userId, planId, nodeId) => {
  const node = nodeStmt.get(nodeId, planId);
  if (!node) return null;
  if (node.node_type === 'subject') return { node, skipped: true };

  const next = node.status === 'completed' ? 'pending' : 'completed';
  setNodeStatus.run(next, next === 'completed' ? new Date().toISOString() : null, nodeId);

  if (node.topic_id) {
    upsertProgress.run(userId, node.topic_id, planId, next === 'completed' ? 'completed' : 'pending');
  }

  const progress = recompute(planId);
  return { node: { ...node, status: next }, progress };
});

/** Swaps a node with its neighbour in the plan's running order. */
const moveNode = db.transaction((planId, nodeId, direction) => {
  const nodes = orderedNodes.all(planId);
  const index = nodes.findIndex((n) => n.id === nodeId);
  if (index < 0) return false;

  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= nodes.length) return false;

  const a = nodes[index];
  const b = nodes[targetIndex];
  swapSequence.run(b.sequence_no, a.id);
  swapSequence.run(a.sequence_no, b.id);
  return true;
});

function nextActionNode(planId) {
  return (
    db
      .prepare(
        `SELECT * FROM roadmap_nodes
          WHERE study_plan_id = ? AND node_type <> 'subject'
            AND status NOT IN ('completed', 'skipped')
          ORDER BY sequence_no LIMIT 1`
      )
      .get(planId) || null
  );
}

/** Shapes the data Chart.js needs, computed from roadmap_nodes only. */
function planChartData(nodes) {
  const subjectLabels = [];
  const subjectCompleted = [];
  const subjectRemaining = [];

  let currentSubject = null;
  const subjectIndex = new Map();

  for (const node of nodes) {
    if (node.node_type === 'subject') {
      currentSubject = node.title;
      if (!subjectIndex.has(currentSubject)) {
        subjectIndex.set(currentSubject, subjectLabels.length);
        subjectLabels.push(currentSubject);
        subjectCompleted.push(0);
        subjectRemaining.push(0);
      }
      continue;
    }
    if (node.node_type !== 'topic' || currentSubject === null) continue;
    const i = subjectIndex.get(currentSubject);
    if (i === undefined) continue;
    if (node.status === 'completed') subjectCompleted[i] += 1;
    else subjectRemaining[i] += 1;
  }

  const weekMap = new Map();
  for (const node of nodes) {
    if (node.node_type === 'subject') continue;
    if (!weekMap.has(node.week_no)) weekMap.set(node.week_no, { planned: 0, completed: 0 });
    const bucket = weekMap.get(node.week_no);
    bucket.planned += node.estimated_hours || 0;
    if (node.status === 'completed') bucket.completed += node.estimated_hours || 0;
  }

  const weeks = [...weekMap.keys()].sort((a, b) => a - b);
  const round1 = (n) => Math.round(n * 10) / 10;

  return {
    subjects: { labels: subjectLabels, completed: subjectCompleted, remaining: subjectRemaining },
    weeks: {
      labels: weeks.map((w) => `W${w}`),
      planned: weeks.map((w) => round1(weekMap.get(w).planned)),
      completed: weeks.map((w) => round1(weekMap.get(w).completed))
    }
  };
}

module.exports = { recompute, toggleNode, moveNode, nextActionNode, planChartData };
