'use strict';
const express = require('express');
const router = express.Router();

const learningService = require('../services/learning-service');
const packageService = require('../services/package-service');
const quizService = require('../services/quiz-service');
const mockService = require('../services/mock-service');
const storeService = require('../services/store-service');
const { requireOnboarded } = require('../middleware/auth');
const { attachPackageAccess, requireSubjectPackage } = require('../middleware/paid-access');
const { parseNoteSections } = require('../utils/note-content');

const MAX_PAGE = 50;

function loadContext(req) {
  const context = learningService.activeContext(req.user.id);
  const unlocked = packageService.unlockedSubjectIds(req.user.id);
  return { context, unlocked };
}

function toInt(value) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

function filterQuery(filters) {
  const params = new URLSearchParams();
  if (filters.subjectId) params.set('subject', filters.subjectId);
  if (filters.topicId) params.set('topic', filters.topicId);
  if (filters.year) params.set('year', filters.year);
  if (filters.difficulty) params.set('difficulty', filters.difficulty);
  const query = params.toString();
  return query ? `?${query}` : '';
}

/** Only ever redirect back into the learning area. */
function safeReturn(value, fallback) {
  return typeof value === 'string' && value.startsWith('/learning') ? value : fallback;
}

function branchGuard(res, context, view, data) {
  if (context.branchId) return false;
  res.status(200).render('learning/no-branch', {
    title: 'Choose your exam',
    modules: [],
    context
  });
  return true;
}

/* ------------------------------------------------------------------ hub --- */

router.get('/', requireOnboarded, (req, res) => {
  const { context, unlocked } = loadContext(req);
  const modules = learningService.moduleCounts(req.user.id, context, unlocked);
  const feed = learningService.lessonFeed(req.user.id, context.branchId);
  const packages = packageService.branchPackages(req.user.id, context.branchId);

  res.render('learning/hub', {
    title: 'My Learning',
    context,
    modules,
    stats: feed.stats,
    packages,
    unlockedCount: unlocked.size,
    recommendedBooks: storeService.recommendedReferenceBooks(context)
  });
});

/* --------------------------------------------------------------- videos --- */

router.get('/videos', requireOnboarded, (req, res) => {
  const { context } = loadContext(req);
  if (!context.branchId) return branchGuard(res, context);

  const subjectId = toInt(req.query.subject);
  const topicId = toInt(req.query.topic);
  const feed = learningService.lessonFeed(req.user.id, context.branchId, { subjectId, topicId });
  const current = learningService.nextLesson(req.user.id, context.branchId);

  res.render('learning/videos', {
    title: 'Video lessons',
    context,
    feed,
    current,
    subjects: learningService.subjectsForBranch(context.branchId),
    subjectId,
    topicId
  });
});

router.post('/videos/:lessonId/complete', requireOnboarded, (req, res) => {
  const lessonId = toInt(req.params.lessonId);
  const lesson = lessonId ? learningService.lessonById(lessonId) : null;

  if (!lesson) {
    req.session.flash = { type: 'warning', message: 'That lesson no longer exists.' };
    return res.redirect('/learning/videos');
  }

  const result = learningService.setLessonStatus(req.user.id, lessonId, 'completed');
  req.session.flash = {
    type: 'success',
    message: result && result.topic.total === result.topic.done
      ? `Lesson complete. "${result.lesson.topic_name}" is fully watched, so your roadmap moved forward.`
      : 'Lesson marked complete. Your progress has been saved.'
  };

  return res.redirect(safeReturn(req.body.returnTo, `/learning/videos?topic=${lesson.topic_id}`));
});

router.post('/videos/:lessonId/reset', requireOnboarded, (req, res) => {
  const lessonId = toInt(req.params.lessonId);
  const lesson = lessonId ? learningService.lessonById(lessonId) : null;
  if (!lesson) return res.redirect('/learning/videos');

  learningService.setLessonStatus(req.user.id, lessonId, 'pending');
  req.session.flash = { type: 'info', message: 'Lesson reopened.' };
  return res.redirect(safeReturn(req.body.returnTo, `/learning/videos?topic=${lesson.topic_id}`));
});

/* ---------------------------------------------------------------- notes --- */

router.get('/notes', requireOnboarded, (req, res) => {
  const { context, unlocked } = loadContext(req);
  if (!context.branchId) return branchGuard(res, context);

  const subjectId = toInt(req.query.subject);
  const topicId = toInt(req.query.topic);
  const feed = learningService.noteFeed(context.branchId, unlocked, { subjectId, topicId });

  res.render('learning/notes', {
    title: 'Notes',
    context,
    feed,
    subjects: learningService.subjectsForBranch(context.branchId),
    packages: packageService.branchPackages(req.user.id, context.branchId),
    subjectId,
    topicId
  });
});

router.get('/notes/:id', requireOnboarded, (req, res) => {
  const noteId = toInt(req.params.id);
  const note = noteId ? learningService.noteById(noteId) : null;

  if (!note) {
    req.session.flash = { type: 'warning', message: 'That note no longer exists.' };
    return res.redirect('/learning/notes');
  }

  const { unlocked } = loadContext(req);
  const isLocked = !unlocked.has(note.subject_id);
  note.sections = parseNoteSections(note.body, note.summary);
  const pkg = packageService.branchPackages(req.user.id, note.branch_id).find(
    (row) => row.subject_id === note.subject_id
  );
  const recommendedBooks = storeService.recommendedReferenceBooks({
    examId: note.exam_id,
    branchId: note.branch_id
  });

  res.render('learning/note-detail', {
    title: note.title,
    note,
    isLocked,
    pkg,
    recommendedBooks
  });
});

router.post('/notes/:id/unlock', requireOnboarded, (req, res) => {
  const noteId = toInt(req.params.id);
  const note = noteId ? learningService.noteById(noteId) : null;
  if (!note) return res.redirect('/learning/notes');
  return res.redirect(`/packages#subject-${note.subject_id}`);
});

/* ------------------------------------------------------------- formulas --- */

router.get('/formulas', requireOnboarded, attachPackageAccess, (req, res) => {
  const { context } = loadContext(req);
  const unlocked = req.activeSubjectIds;
  if (!context.branchId) return branchGuard(res, context);

  const subjectId = toInt(req.query.subject);
  const topicId = toInt(req.query.topic);
  const rawFeed = learningService.formulaFeed(context.branchId, { subjectId, topicId });
  const allowedSubjects = rawFeed.subjects.filter((subject) => unlocked.has(subject.id));
  const feed = {
    subjects: allowedSubjects,
    stats: { total: allowedSubjects.reduce((sum, subject) =>
      sum + subject.topics.reduce((topicSum, topic) => topicSum + topic.formulas.length, 0), 0) }
  };

  res.render('learning/formulas', {
    title: 'Important formulas',
    context,
    feed,
    subjects: learningService.subjectsForBranch(context.branchId),
    packages: packageService.branchPackages(req.user.id, context.branchId),
    unlocked,
    subjectId,
    topicId
  });
});

/* ------------------------------------------------------- practice + pyqs --- */

function mountQuiz(source, basePath, viewName, pageTitle) {
  const subjectGuard = source === 'pyq'
    ? requireSubjectPackage((req) => {
        const question = quizService.getQuestion(toInt(req.params.id));
        return question ? question.subject_id : null;
      })
    : (req, res, next) => next();

  router.get(basePath, requireOnboarded, attachPackageAccess, (req, res) => {
    const { context } = loadContext(req);
    const unlocked = req.activeSubjectIds;
    if (!context.branchId) return branchGuard(res, context);

    const filters = {
      branchId: context.branchId,
      examId: context.examId,
      subjectId: toInt(req.query.subject),
      topicId: toInt(req.query.topic),
      year: toInt(req.query.year),
      difficulty: ['easy', 'medium', 'hard'].includes(req.query.difficulty) ? req.query.difficulty : null,
      source,
      subjectIds: source === 'pyq' ? Array.from(unlocked) : undefined
    };

    const total = quizService.countQuestions(filters);
    const limit = 10;
    const pages = Math.max(1, Math.ceil(total / limit));
    const requestedPage = Number(req.query.page);
    const page = Number.isSafeInteger(requestedPage)
      ? Math.min(pages, Math.max(1, requestedPage))
      : 1;
    const offset = (page - 1) * limit;

    const questions = quizService.listQuestions({ ...filters, limit, offset });
    const options = quizService.filterOptions({ branchId: context.branchId, examId: context.examId });

    res.render(viewName, {
      title: pageTitle,
      context,
      questions,
      filters,
      query: filterQuery(filters),
      options,
      total,
      page,
      pages,
      basePath: `/learning${basePath}`
    });
  });

  router.get(`${basePath}/:id`, requireOnboarded, attachPackageAccess, subjectGuard, (req, res) => {
    const questionId = toInt(req.params.id);
    const question = questionId ? quizService.getQuestion(questionId) : null;

    if (!question) {
      req.session.flash = { type: 'warning', message: 'That question no longer exists.' };
      return res.redirect(`/learning${basePath}`);
    }

    const { context } = loadContext(req);
    const unlocked = req.activeSubjectIds;
    const filters = {
      branchId: context.branchId,
      examId: context.examId,
      subjectId: toInt(req.query.subject),
      topicId: toInt(req.query.topic),
      year: toInt(req.query.year),
      difficulty: ['easy', 'medium', 'hard'].includes(req.query.difficulty) ? req.query.difficulty : null,
      source,
      subjectIds: source === 'pyq' ? Array.from(unlocked) : undefined
    };

    res.render('learning/question', {
      title: pageTitle,
      context,
      question,
      filters,
      query: filterQuery(filters),
      result: null,
      previous: null,
      nextId: null,
      pageTitle,
      basePath: `/learning${basePath}`
    });
  });

  router.post(`${basePath}/:id`, requireOnboarded, attachPackageAccess, subjectGuard, (req, res) => {
    const questionId = toInt(req.params.id);
    const question = questionId ? quizService.getQuestion(questionId) : null;

    if (!question) {
      req.session.flash = { type: 'warning', message: 'That question no longer exists.' };
      return res.redirect(`/learning${basePath}`);
    }

    const { context } = loadContext(req);
    const unlocked = req.activeSubjectIds;
    const filters = {
      branchId: context.branchId,
      examId: context.examId,
      subjectId: toInt(req.body.subject),
      topicId: toInt(req.body.topic),
      year: toInt(req.body.year),
      difficulty: ['easy', 'medium', 'hard'].includes(req.body.difficulty) ? req.body.difficulty : null,
      source,
      subjectIds: source === 'pyq' ? Array.from(unlocked) : undefined
    };

    const selectedIndex =
      req.body.selectedIndex === undefined || req.body.selectedIndex === '' ? null : Number(req.body.selectedIndex);
    const numericalValue =
      req.body.numericalValue === undefined || String(req.body.numericalValue).trim() === ''
        ? null
        : Number(req.body.numericalValue);

    const graded = quizService.grade(question, { selectedIndex, numericalValue });

    if (graded.answered) {
      quizService.recordAttempt({
        userId: req.user.id,
        questionId: question.id,
        context: source === 'pyq' ? 'pyq' : 'practice',
        selectedIndex,
        numericalValue,
        isCorrect: graded.isCorrect
      });
    }

    const previous = quizService.lastAttemptFor(req.user.id, question.id);

    // Walk the same filtered set so "next" follows what the student was browsing.
    const list = quizService.listQuestions({ ...filters, limit: MAX_PAGE, offset: 0 });
    const position = list.findIndex((row) => row.id === question.id);
    const nextId = position >= 0 && position < list.length - 1 ? list[position + 1].id : null;

    res.render('learning/question', {
      title: pageTitle,
      context,
      question,
      filters,
      query: filterQuery(filters),
      basePath,
      result: {
        ...graded,
        selectedIndex,
        numericalValue,
        recorded: graded.answered
      },
      previous,
      nextId,
      pageTitle,
      basePath: `/learning${basePath}`
    });
  });
}

mountQuiz('practice', '/practice', 'learning/practice', 'Practice questions');
mountQuiz('pyq', '/pyqs', 'learning/pyqs', 'Previous year questions');

/* ----------------------------------------------------------- mock tests --- */

router.get('/mock-tests', requireOnboarded, attachPackageAccess, (req, res) => {
  const { context } = loadContext(req);
  if (!context.examId) return branchGuard(res, context);

  const unlocked = req.activeSubjectIds;
  const allTests = mockService.listTests({
    examId: context.examId,
    branchId: context.branchId,
    userId: req.user.id
  });
  const tests = allTests.filter((test) => !test.subject_id || unlocked.has(test.subject_id));
  const lockedTests = allTests.filter((test) => test.subject_id && !unlocked.has(test.subject_id));

  res.render('learning/mock-tests', {
    title: 'Mock tests',
    context,
    tests,
    lockedTests,
    recent: mockService.recentAttempts(req.user.id, 5)
  });
});

router.post(
  '/mock-tests/:id/start',
  requireOnboarded,
  requireSubjectPackage((req) => {
    const test = mockService.getTest(toInt(req.params.id));
    return test ? test.subject_id : null;
  }),
  (req, res) => {
  const testId = toInt(req.params.id);
  const test = testId ? mockService.getTest(testId) : null;

  if (!test) {
    req.session.flash = { type: 'warning', message: 'That test is not available.' };
    return res.redirect('/learning/mock-tests');
  }
  const attempt = mockService.startOrResume(req.user.id, test.id);
  return res.redirect(`/learning/mock-tests/attempt/${attempt.id}`);
  }
);

router.get(
  '/mock-tests/attempt/:attemptId',
  requireOnboarded,
  requireSubjectPackage((req) => {
    const attempt = mockService.getAttempt(req.user.id, toInt(req.params.attemptId));
    if (!attempt || attempt.status === 'submitted') return null;
    const test = mockService.getTest(attempt.mock_test_id);
    return test ? test.subject_id : null;
  }),
  (req, res) => {
  const attemptId = toInt(req.params.attemptId);
  const attempt = attemptId ? mockService.getAttempt(req.user.id, attemptId) : null;

  if (!attempt) {
    req.session.flash = { type: 'warning', message: 'That attempt could not be found.' };
    return res.redirect('/learning/mock-tests');
  }

  if (attempt.status === 'submitted') {
    return res.redirect(`/learning/mock-tests/attempt/${attempt.id}/results`);
  }

  const test = mockService.getTest(attempt.mock_test_id);
  if (!test) return res.redirect('/learning/mock-tests');
  const remaining = mockService.remainingSeconds(attempt, test);

  // A reload after the clock ran out still has to close the attempt.
  if (remaining === 0) {
    mockService.submitAttempt(req.user.id, attempt, test, {}, { autoSubmitted: true });
    req.session.flash = { type: 'warning', message: 'Time was up, so the test was submitted automatically.' };
    return res.redirect(`/learning/mock-tests/attempt/${attempt.id}/results`);
  }

  res.render('learning/mock-runner', {
    title: test.title,
    test,
    attempt,
    questions: mockService.testQuestions(test.id),
    remaining
  });
  }
);

router.post('/mock-tests/attempt/:attemptId/submit', requireOnboarded, (req, res) => {
  const attemptId = toInt(req.params.attemptId);
  const attempt = attemptId ? mockService.getAttempt(req.user.id, attemptId) : null;

  if (!attempt) {
    req.session.flash = { type: 'warning', message: 'That attempt could not be found.' };
    return res.redirect('/learning/mock-tests');
  }

  if (attempt.status === 'submitted') {
    return res.redirect(`/learning/mock-tests/attempt/${attempt.id}/results`);
  }

  const test = mockService.getTest(attempt.mock_test_id);
  if (!test) return res.redirect('/learning/mock-tests');

  const autoSubmitted = req.body.autoSubmitted === '1';
  mockService.submitAttempt(req.user.id, attempt, test, req.body, { autoSubmitted });

  req.session.flash = {
    type: autoSubmitted ? 'warning' : 'success',
    message: autoSubmitted
      ? 'Time was up, so the test was submitted automatically.'
      : 'Test submitted. Here is your breakdown.'
  };

  return res.redirect(`/learning/mock-tests/attempt/${attempt.id}/results`);
});

router.get('/mock-tests/attempt/:attemptId/results', requireOnboarded, (req, res) => {
  const attemptId = toInt(req.params.attemptId);
  const attempt = attemptId ? mockService.getAttempt(req.user.id, attemptId) : null;

  if (!attempt || attempt.status !== 'submitted') {
    req.session.flash = { type: 'warning', message: 'That result is not ready yet.' };
    return res.redirect('/learning/mock-tests');
  }

  const test = mockService.getTest(attempt.mock_test_id);
  if (!test) return res.redirect('/learning/mock-tests');

  const chart = mockService.breakdown(attempt, test);

  res.render('learning/mock-results', {
    title: `${test.title} - result`,
    test,
    attempt,
    review: mockService.attemptReview(attempt, test),
    chartJson: JSON.stringify(chart)
  });
});

module.exports = router;
