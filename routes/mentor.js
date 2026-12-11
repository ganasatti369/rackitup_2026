'use strict';
const express = require('express');
const router = express.Router();

const learningService = require('../services/learning-service');
const mentorService = require('../services/mentor-service');
const { requireOnboarded } = require('../middleware/auth');

function buildPage(req) {
  const context = learningService.activeContext(req.user.id);
  const insights = mentorService.insights(req.user.id, context);
  return { context, insights };
}

router.get('/', requireOnboarded, (req, res) => {
  res.render('mentor', { title: 'AI Mentor', ...buildPage(req), asked: null, reply: null });
});

router.post('/ask', requireOnboarded, (req, res) => {
  const asked = String(req.body.question || '').trim().slice(0, 400);
  const page = buildPage(req);
  const reply = asked ? mentorService.answer(asked, page.insights) : null;

  res.render('mentor', { title: 'AI Mentor', ...page, asked: asked || null, reply });
});

module.exports = router;
