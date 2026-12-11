'use strict';
const express = require('express');
const router = express.Router();

const examService = require('../services/exam-service');
const onboarding = require('../services/onboarding-service');
const planService = require('../services/plan-service');
const { requireAuth, requireStep } = require('../middleware/auth');
const {
  step1Rules,
  step2Rules,
  step3Rules,
  step4Rules,
  collectErrors,
  minTargetDate,
  LANGUAGES,
  EDUCATION_CATEGORIES,
  LEVELS
} = require('../utils/validators');
const { todayIso } = require('../utils/dates');

const STEP_TITLES = {
  1: 'Personalisation',
  2: 'Choose your exams',
  3: 'Compare and start',
  4: 'Your roadmap',
  5: 'Ready to begin'
};

function primarySelection(userId) {
  const list = examService.getSelectedExams(userId);
  return list.find((item) => item.is_primary) || list[0] || null;
}

/** Collapses a flat node list into per-subject blocks for the preview. */
function previewGroups(nodes) {
  return planService
    .groupNodes(nodes)
    .map((group) => {
      const items = group.items;
      const weeks = items.map((item) => item.week_no);
      return {
        title: group.subject.title,
        weekStart: weeks.length ? Math.min(...weeks) : 1,
        weekEnd: weeks.length ? Math.max(...weeks) : 1,
        hours: Math.round(items.reduce((sum, item) => sum + item.estimated_hours, 0) * 10) / 10,
        topics: items.filter((item) => item.node_type === 'topic'),
        milestones: items.filter((item) => item.node_type === 'milestone')
      };
    })
    .filter((group) => group.topics.length > 0);
}

router.get('/', requireAuth, (req, res) => {
  const prefs = req.prefs;
  if (prefs && prefs.onboarding_status === 'completed') return res.redirect('/dashboard');
  const step = prefs ? prefs.onboarding_step : 1;
  return res.redirect(`/onboarding/step-${Math.min(5, Math.max(1, step))}`);
});

/* ---------------------------------------------------------------- step 1 --- */

router.get('/step-1', requireStep(1), (req, res) => {
  res.render('onboarding/step-1', {
    title: STEP_TITLES[1],
    step: 1,
    languages: LANGUAGES,
    educationCategories: EDUCATION_CATEGORIES,
    errors: {},
    old: {
      language: (req.prefs && req.prefs.language) || 'en',
      educationCategory: (req.prefs && req.prefs.education_category) || ''
    }
  });
});

router.post('/step-1', requireStep(1), step1Rules, (req, res) => {
  const errors = collectErrors(req);
  if (Object.keys(errors).length > 0) {
    return res.status(422).render('onboarding/step-1', {
      title: STEP_TITLES[1],
      step: 1,
      languages: LANGUAGES,
      educationCategories: EDUCATION_CATEGORIES,
      errors,
      old: { language: req.body.language, educationCategory: req.body.educationCategory }
    });
  }

  onboarding.saveStep1(req.user.id, {
    language: req.body.language,
    educationCategory: req.body.educationCategory
  });
  return res.redirect('/onboarding/step-2');
});

/* ---------------------------------------------------------------- step 2 --- */

router.get('/step-2', requireStep(2), (req, res) => {
  const categories = examService.categoriesWithExams().map((category) => ({
    ...category,
    exams: category.exams.map((exam) => ({
      ...exam,
      branches: examService.branchesForExam(exam.id)
    }))
  }));

  const selected = examService.getSelectedExams(req.user.id);
  const selectedIds = selected.map((item) => item.exam_id);
  const branchByExam = {};
  for (const item of selected) branchByExam[item.exam_id] = item.branch_id;

  res.render('onboarding/step-2', {
    title: STEP_TITLES[2],
    step: 2,
    categories,
    selectedIds,
    branchByExam,
    errors: {}
  });
});

router.post('/step-2', requireStep(2), step2Rules, (req, res) => {
  const raw = Array.isArray(req.body.exams) ? req.body.exams : req.body.exams ? [req.body.exams] : [];
  const selections = [];

  for (const value of raw) {
    const examId = Number(value);
    if (!Number.isInteger(examId)) continue;
    const exam = examService.getExamById(examId);
    if (!exam) continue;

    const branches = examService.branchesForExam(examId);
    if (branches.length === 0) continue;

    const requested = Number(req.body[`branch_${examId}`]);
    const branchId = branches.some((branch) => branch.id === requested) ? requested : branches[0].id;
    selections.push({ examId, branchId });
  }

  const errors = collectErrors(req);
  if (Object.keys(errors).length > 0 || selections.length === 0) {
    const categories = examService.categoriesWithExams().map((category) => ({
      ...category,
      exams: category.exams.map((exam) => ({
        ...exam,
        branches: examService.branchesForExam(exam.id)
      }))
    }));
    return res.status(422).render('onboarding/step-2', {
      title: STEP_TITLES[2],
      step: 2,
      categories,
      selectedIds: raw.map(Number).filter(Number.isInteger),
      branchByExam: {},
      errors:
        Object.keys(errors).length > 0
          ? errors
          : { exams: { msg: 'Select at least one examination category.' } }
    });
  }

  onboarding.saveSelections(req.user.id, selections);
  onboarding.bumpStep(req.user.id, 3);
  return res.redirect('/onboarding/step-3');
});

/* ---------------------------------------------------------------- step 3 --- */

router.get('/step-3', requireStep(3), (req, res) => {
  const selected = examService.getSelectedExams(req.user.id);
  if (selected.length === 0) return res.redirect('/onboarding/step-2');

  res.render('onboarding/step-3', {
    title: STEP_TITLES[3],
    step: 3,
    exams: selected,
    errors: {}
  });
});

router.post('/step-3', requireStep(3), step3Rules, (req, res) => {
  const selected = examService.getSelectedExams(req.user.id);
  const examId = Number(req.body.primaryExamId);
  const chosen = selected.find((item) => item.exam_id === examId);

  if (!chosen) {
    return res.status(422).render('onboarding/step-3', {
      title: STEP_TITLES[3],
      step: 3,
      exams: selected,
      errors: { primaryExamId: { msg: 'Choose one of the exams you selected.' } }
    });
  }

  onboarding.setPrimary(req.user.id, examId);
  onboarding.bumpStep(req.user.id, 4);
  return res.redirect('/onboarding/step-4');
});

/* ---------------------------------------------------------------- step 4 --- */

router.get('/step-4', requireStep(4), (req, res) => {
  const primary = primarySelection(req.user.id);
  if (!primary) return res.redirect('/onboarding/step-2');

  const draft = planService.getDraftPlan(req.user.id, primary.exam_id);
  const preview = draft
    ? { plan: draft, groups: previewGroups(planService.getNodes(draft.id)) }
    : null;

  res.render('onboarding/step-4', {
    title: STEP_TITLES[4],
    step: 4,
    primary,
    preview,
    levels: LEVELS,
    minTargetDate: minTargetDate(),
    today: todayIso(),
    errors: {},
    old: {
      currentLevel: (req.prefs && req.prefs.current_level) || 'beginner',
      dailyStudyHours: (req.prefs && req.prefs.daily_study_hours) || 3,
      targetDate: (req.prefs && req.prefs.target_date) || ''
    }
  });
});

router.post('/step-4', requireStep(4), step4Rules, (req, res) => {
  const primary = primarySelection(req.user.id);
  if (!primary) return res.redirect('/onboarding/step-2');

  const errors = collectErrors(req);
  if (Object.keys(errors).length > 0) {
    return res.status(422).render('onboarding/step-4', {
      title: STEP_TITLES[4],
      step: 4,
      primary,
      preview: null,
      levels: LEVELS,
      minTargetDate: minTargetDate(),
      today: todayIso(),
      errors,
      old: {
        currentLevel: req.body.currentLevel,
        dailyStudyHours: req.body.dailyStudyHours,
        targetDate: req.body.targetDate
      }
    });
  }

  const level = req.body.currentLevel;
  const dailyHours = Number(req.body.dailyStudyHours);
  const targetDate = req.body.targetDate;

  let result;
  try {
    result = planService.buildDraft(req.user.id, {
      examId: primary.exam_id,
      branchId: primary.branch_id,
      level,
      dailyHours,
      targetDate
    });
  } catch (err) {
    return res.status(422).render('onboarding/step-4', {
      title: STEP_TITLES[4],
      step: 4,
      primary,
      preview: null,
      levels: LEVELS,
      minTargetDate: minTargetDate(),
      today: todayIso(),
      errors: { targetDate: { msg: err.message } },
      old: { currentLevel: level, dailyStudyHours: dailyHours, targetDate }
    });
  }

  onboarding.savePlanInputs(req.user.id, { level, dailyHours, targetDate });
  onboarding.bumpStep(req.user.id, 5);

  req.session.flash = {
    type: 'success',
    message: `Roadmap generated: ${result.stats.totalTopics} topics across ${result.stats.totalWeeks} weeks.`
  };
  return res.redirect('/onboarding/step-4');
});

/* ---------------------------------------------------------------- step 5 --- */

router.get('/step-5', requireStep(5), (req, res) => {
  const primary = primarySelection(req.user.id);
  if (!primary) return res.redirect('/onboarding/step-2');

  const draft = planService.getDraftPlan(req.user.id, primary.exam_id);
  if (!draft) return res.redirect('/onboarding/step-4');

  res.render('onboarding/step-5', {
    title: STEP_TITLES[5],
    step: 5,
    primary,
    plan: planService.planSummary(draft),
    errors: {}
  });
});

router.post('/step-5', requireStep(5), (req, res) => {
  const primary = primarySelection(req.user.id);
  if (!primary) return res.redirect('/onboarding/step-2');

  const draft = planService.getDraftPlan(req.user.id, primary.exam_id);
  if (!draft) return res.redirect('/onboarding/step-4');

  if (req.body.action === 'start') {
    planService.activatePlan(req.user.id, draft.id);
    onboarding.completeOnboarding(req.user.id);
    req.session.flash = { type: 'success', message: 'Your plan is live. Here is what to do next.' };
    return res.redirect('/dashboard');
  }

  onboarding.bumpStep(req.user.id, 5);
  req.session.flash = {
    type: 'info',
    message: 'Progress saved. Sign in any time and you will land right here to resume.'
  };
  return res.redirect('/onboarding/step-5');
});

/** Recovery path: lets a user rebuild a plan if their active one is ever missing. */
router.post('/restart', requireAuth, (req, res) => {
  onboarding.bumpStep(req.user.id, 4);
  req.session.flash = { type: 'info', message: 'Let us rebuild your roadmap from your current inputs.' };
  return res.redirect('/onboarding/step-4');
});

module.exports = router;
