'use strict';
const express = require('express');
const router = express.Router();

const db = require('../db');
const learningService = require('../services/learning-service');
const mentorService = require('../services/mentor-service');
const { requireOnboarded } = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');

function buildPage(req) {
  const context = learningService.activeContext(req.user.id);
  const insights = mentorService.insights(req.user.id, context);
  const subjects = context.branchId
    ? db.prepare('SELECT id, name FROM subjects WHERE branch_id = ? ORDER BY order_index, id').all(context.branchId)
    : [];
  return { context, insights, subjects, usage: mentorService.usageFor(req.user.id) };
}

router.get('/', requireOnboarded, (req, res) => {
  res.render('mentor', {
    title: 'AI Mentor',
    ...buildPage(req),
    asked: null,
    reply: null,
    replyBlocks: [],
    answerSource: null,
    usageLimit: null
  });
});

router.post('/ask', requireOnboarded, asyncHandler(async (req, res) => {
  const asked = String(req.body.question || '').trim().slice(0, 400);
  const page = buildPage(req);
  const result = asked
    ? await mentorService.ask({
        userId: req.user.id,
        question: asked,
        context: page.context,
        language: (req.prefs && req.prefs.language) || 'en',
        subjectId: Number(req.body.subjectId) || null,
        insightsData: page.insights
      })
    : null;

  res.render('mentor', {
    title: 'AI Mentor',
    ...page,
    asked: asked || null,
    reply: result && result.text,
    replyBlocks: result ? mentorService.formatReply(result.text) : [],
    answerSource: result && result.source,
    usage: result ? result.quota.used : page.usage,
    usageLimit: result ? result.quota.limit : null
  });
}));

module.exports = router;
