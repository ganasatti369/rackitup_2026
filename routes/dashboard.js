'use strict';
const express = require('express');
const router = express.Router();

const planService = require('../services/plan-service');
const progressService = require('../services/progress-service');
const learningService = require('../services/learning-service');
const packageService = require('../services/package-service');
const { requireOnboarded } = require('../middleware/auth');
const { daysBetween, todayIso, formatDate } = require('../utils/dates');

const ENCOURAGEMENT = [
  'A steady hour today beats a heroic ten hours next week.',
  'Small sessions, repeated daily, are what actually move a rank.',
  'You are closer than the syllabus makes it feel. Keep the sequence.',
  'Finish the topic in front of you. The rest is a queue, not a wall.',
  'Consistency is the only unfair advantage in this exam.'
];

function encouragementFor(percent) {
  if (percent >= 80) return 'You are in the final stretch. Revision and mock tests from here.';
  if (percent >= 50) return 'Halfway there. Hold the pace and protect your revision days.';
  if (percent >= 20) return 'The habit is forming. Keep the daily block and the plan does the rest.';
  return ENCOURAGEMENT[percent % ENCOURAGEMENT.length];
}

function prettyExpiring(rows) {
  return rows.map((row) => ({
    ...row,
    severity: packageService.severityFor(row.daysLeft),
    prettyExpiry: formatDate(row.expires_at.slice(0, 10)),
    dayLabel: row.daysLeft === 0 ? 'today' : `${row.daysLeft} day${row.daysLeft === 1 ? '' : 's'}`
  }));
}

router.get('/', requireOnboarded, (req, res) => {
  const context = learningService.activeContext(req.user.id);
  const unlocked = packageService.unlockedSubjectIds(req.user.id);

  const base = {
    title: 'Home',
    context,
    plan: context.plan,
    exam: context.exam,
    branch: context.branch,
    expiring: prettyExpiring(packageService.expiringPackages(req.user.id, 7)),
    modules: null,
    nextStep: null,
    continueLearning: null,
    summary: null,
    subjects: [],
    milestones: [],
    chartJson: null,
    encouragement: encouragementFor(0),
    daysLeft: null
  };

  if (!context.exam) return res.render('dashboard', base);

  const modules = learningService.moduleCounts(req.user.id, context, unlocked);
  const nextStep = learningService.nextStep(req.user.id, context);
  const continueLearning = learningService.continueLearning(req.user.id, context.branchId);

  if (!context.plan) {
    return res.render('dashboard', {
      ...base,
      modules,
      nextStep,
      continueLearning,
      encouragement: 'Pick an exam and build a roadmap and every module below fills up.'
    });
  }

  const plan = context.plan;
  const nodes = planService.getNodes(plan.id);
  const summary = planService.planSummary(plan);

  const subjects = planService
    .groupNodes(nodes)
    .map((group) => {
      const topics = group.items.filter((item) => item.node_type === 'topic');
      return {
        title: group.subject.title,
        total: topics.length,
        done: topics.filter((topic) => topic.status === 'completed').length,
        hours: Math.round(group.items.reduce((sum, item) => sum + item.estimated_hours, 0) * 10) / 10
      };
    })
    .filter((subject) => subject.total > 0);

  const milestones = nodes
    .filter((node) => node.node_type === 'milestone' && node.status !== 'completed')
    .slice(0, 4)
    .map((node) => ({ ...node, prettyDate: formatDate(node.planned_date) }));

  return res.render('dashboard', {
    ...base,
    modules,
    nextStep,
    continueLearning,
    summary,
    subjects,
    milestones,
    chartJson: JSON.stringify(progressService.planChartData(nodes)),
    encouragement: encouragementFor(plan.progress_percent),
    daysLeft: daysBetween(todayIso(), plan.target_date),
    nextAction: progressService.nextActionNode(plan.id)
  });
});

module.exports = router;
