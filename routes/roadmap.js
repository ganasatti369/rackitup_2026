'use strict';
const express = require('express');
const router = express.Router();

const planService = require('../services/plan-service');
const progressService = require('../services/progress-service');
const { requireOnboarded } = require('../middleware/auth');
const { formatDate } = require('../utils/dates');

function loadPlan(req, res, next) {
  const plan = planService.getActivePlan(req.user.id);
  if (!plan) return res.redirect('/dashboard');
  req.plan = plan;
  return next();
}

function renderRoadmap(req, res, extra = {}) {
  const nodes = planService.getNodes(req.plan.id);
  const groups = planService.groupNodes(nodes).map((group) => ({
    subject: group.subject,
    prettyDate: formatDate(group.subject.planned_date),
    hours: Math.round(group.items.reduce((sum, item) => sum + item.estimated_hours, 0) * 10) / 10,
    done: group.items.filter((item) => item.status === 'completed').length,
    total: group.items.length,
    items: group.items.map((item) => ({ ...item, prettyDate: formatDate(item.planned_date) }))
  }));

  res.render('roadmap', {
    title: 'Your roadmap',
    plan: req.plan,
    summary: planService.planSummary(req.plan),
    groups,
    ...extra
  });
}

router.get('/', requireOnboarded, loadPlan, (req, res) => renderRoadmap(req, res));

router.post('/:planId/node/:nodeId/toggle', requireOnboarded, loadPlan, (req, res) => {
  const planId = Number(req.params.planId);
  const nodeId = Number(req.params.nodeId);
  if (planId !== req.plan.id || !Number.isInteger(nodeId)) {
    req.session.flash = { type: 'warning', message: 'That item no longer exists.' };
    return res.redirect('/roadmap');
  }

  const result = progressService.toggleNode(req.user.id, planId, nodeId);
  if (!result) {
    req.session.flash = { type: 'warning', message: 'That item no longer exists.' };
  }
  return res.redirect('/roadmap');
});

router.post('/:planId/node/:nodeId/move', requireOnboarded, loadPlan, (req, res) => {
  const planId = Number(req.params.planId);
  const nodeId = Number(req.params.nodeId);
  const direction = req.body.direction === 'up' ? 'up' : 'down';

  if (planId !== req.plan.id || !Number.isInteger(nodeId)) {
    return res.redirect('/roadmap');
  }

  progressService.moveNode(planId, nodeId, direction);
  return res.redirect('/roadmap');
});

router.post('/regenerate', requireOnboarded, loadPlan, (req, res) => {
  try {
    planService.regeneratePlan(req.user.id, req.plan);
    req.session.flash = {
      type: 'success',
      message: 'Roadmap rebuilt from your current inputs. Completed topics were kept.'
    };
  } catch (err) {
    req.session.flash = { type: 'danger', message: `Could not rebuild the roadmap: ${err.message}` };
  }
  return res.redirect('/roadmap');
});

module.exports = router;
