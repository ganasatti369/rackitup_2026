'use strict';
const express = require('express');
const router = express.Router();

const planService = require('../services/plan-service');
const progressService = require('../services/progress-service');
const { requireOnboarded } = require('../middleware/auth');

/** Chart data for the dashboard, so a progress toggle can refresh charts in place. */
router.get('/plan/:planId/chart', requireOnboarded, (req, res) => {
  const planId = Number(req.params.planId);
  if (!Number.isInteger(planId)) return res.status(400).json({ error: 'Invalid plan id' });

  const plan = planService.getPlan(req.user.id, planId);
  if (!plan) return res.status(404).json({ error: 'Plan not found' });

  return res.json({
    planId,
    progressPercent: plan.progress_percent,
    chart: progressService.planChartData(planService.getNodes(planId))
  });
});

module.exports = router;
