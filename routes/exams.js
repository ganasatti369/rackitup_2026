'use strict';
const express = require('express');
const router = express.Router();

const examService = require('../services/exam-service');
const storeService = require('../services/store-service');
const { requireOnboarded } = require('../middleware/auth');

router.get('/:slug', requireOnboarded, (req, res, next) => {
  const exam = examService.getExamBySlug(req.params.slug);
  if (!exam) return next();

  const branches = examService.branchesForExam(exam.id);
  const requested = typeof req.query.branch === 'string' ? req.query.branch : null;
  const branch = branches.find((item) => item.code === requested) || branches[0] || null;
  const subjects = branch ? examService.subjectsWithTopics(branch.id) : [];

  return res.render('exams/show', {
    title: exam.name,
    exam,
    branches,
    branch,
    subjects,
    recommendedBooks: branch
      ? storeService.recommendedReferenceBooks({ examId: exam.id, branchId: branch.id })
      : []
  });
});

module.exports = router;
