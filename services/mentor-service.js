'use strict';
const db = require('../db');
const learningService = require('./learning-service');
const quizService = require('./quiz-service');
const packageService = require('./package-service');
const mockService = require('./mock-service');
const { daysBetween, todayIso } = require('../utils/dates');

const weakTopicsStmt = db.prepare(
  `SELECT t.id AS topic_id, t.name AS topic_name, s.name AS subject_name,
          COUNT(*) AS attempts,
          SUM(CASE WHEN qa.is_correct = 0 THEN 1 ELSE 0 END) AS wrong
     FROM question_attempts qa
     JOIN questions q ON q.id = qa.question_id
     JOIN topics t ON t.id = q.topic_id
     JOIN subjects s ON s.id = t.subject_id
    WHERE qa.user_id = ?
    GROUP BY t.id
   HAVING wrong > 0
    ORDER BY wrong DESC, attempts DESC
    LIMIT 4`
);

const mockStatsStmt = db.prepare(
  `SELECT COUNT(*) AS attempts, AVG(accuracy) AS avg_accuracy, MAX(score) AS best
     FROM mock_test_attempts
    WHERE user_id = ? AND status = 'submitted'`
);

const lessonTotalsStmt = db.prepare(
  `SELECT COUNT(*) AS total,
          SUM(CASE WHEN lp.status = 'completed' THEN 1 ELSE 0 END) AS done
     FROM lessons l
     JOIN topics t ON t.id = l.topic_id
     JOIN subjects s ON s.id = t.subject_id
LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
    WHERE s.branch_id = ?`
);

const noteTotalsStmt = db.prepare(
  `SELECT COUNT(*) AS total,
          SUM(CASE WHEN n.is_premium = 1 THEN 1 ELSE 0 END) AS premium
     FROM notes n
     JOIN topics t ON t.id = n.topic_id
     JOIN subjects s ON s.id = t.subject_id
    WHERE s.branch_id = ?`
);

/** Everything the mentor page shows, derived from this student's own data. */
function insights(userId, context) {
  const branchId = context.branchId;
  const nextStep = learningService.nextStep(userId, context);
  const practice = quizService.practiceStats(userId);
  const weakTopics = weakTopicsStmt.all(userId);

  const lessonRow = lessonTotalsStmt.get(userId, branchId || -1);
  const lessons = {
    total: lessonRow.total || 0,
    done: lessonRow.done || 0,
    percent: lessonRow.total ? Math.round(((lessonRow.done || 0) / lessonRow.total) * 100) : 0
  };

  const noteRow = noteTotalsStmt.get(branchId || -1);
  const unlocked = packageService.unlockedSubjectIds(userId);
  const notes = {
    total: noteRow.total || 0,
    premium: noteRow.premium || 0,
    unlockedSubjects: unlocked.size
  };

  const mockRow = mockStatsStmt.get(userId);
  const mocks = {
    attempts: mockRow.attempts || 0,
    averageAccuracy: mockRow.avg_accuracy ? Math.round(mockRow.avg_accuracy * 10) / 10 : 0,
    bestScore: mockRow.best !== null && mockRow.best !== undefined ? mockRow.best : null
  };

  const plan = context.plan;
  const daysLeft = plan ? daysBetween(todayIso(), plan.target_date) : null;

  const recommendations = [];

  if (nextStep) {
    recommendations.push({
      icon: 'bi-play-circle',
      title: nextStep.title,
      body: nextStep.action,
      href: nextStep.href,
      cta: 'Start learning'
    });
  }

  if (weakTopics.length) {
    const weakest = weakTopics[0];
    recommendations.push({
      icon: 'bi-bandaid',
      title: `Patch the gap in ${weakest.topic_name}`,
      body: `You have ${weakest.wrong} wrong answer${weakest.wrong === 1 ? '' : 's'} in ${weakest.topic_name} (${weakest.subject_name}). Re-read the notes, then redo the practice set.`,
      href: `/learning/practice?topic=${weakest.topic_id}`,
      cta: 'Practise this topic'
    });
  }

  if (mocks.attempts === 0) {
    recommendations.push({
      icon: 'bi-stopwatch',
      title: 'Sit one timed mock test',
      body: 'A timed paper is the only honest measure of exam readiness. Start with a 20-minute subject test.',
      href: '/learning/mock-tests',
      cta: 'Open mock tests'
    });
  } else if (mocks.averageAccuracy < 60) {
    recommendations.push({
      icon: 'bi-graph-down',
      title: 'Accuracy is below 60%',
      body: `Your average mock accuracy is ${mocks.averageAccuracy}%. Attempt fewer questions and read every explanation before the next test.`,
      href: '/learning/mock-tests',
      cta: 'Review mock tests'
    });
  }

  if (lessons.percent < 40 && lessons.total > 0) {
    recommendations.push({
      icon: 'bi-camera-video',
      title: 'Build the base with video lessons',
      body: `You have completed ${lessons.done} of ${lessons.total} lessons. Watch two lessons a day and mark them complete so your roadmap keeps advancing.`,
      href: '/learning/videos',
      cta: 'Continue lessons'
    });
  }

  return { nextStep, practice, weakTopics, lessons, notes, mocks, daysLeft, recommendations };
}

const TOPICS = [
  {
    keys: ['next', 'start', 'what should', 'begin'],
    reply: (insightsData) =>
      insightsData.nextStep
        ? `${insightsData.nextStep.action} Open it from the card below and mark each lesson complete as you go.`
        : 'Your roadmap is fully complete. Switch to mock tests and previous year questions to keep the edge.'
  },
  {
    keys: ['weak', 'weakest', 'improve', 'low score'],
    reply: (insightsData) =>
      insightsData.weakTopics.length
        ? `Your weakest area right now is ${insightsData.weakTopics[0].topic_name} with ${insightsData.weakTopics[0].wrong} wrong answers. Do the notes first, then the practice set for that topic only.`
        : 'No weak areas recorded yet. Attempt a practice set so I can see where you lose marks.'
  },
  {
    keys: ['mock', 'test', 'paper', 'timer'],
    reply: (insightsData) =>
      insightsData.mocks.attempts === 0
        ? 'You have not attempted a mock test yet. Start with a 20-minute subject test, then move to the full exam-level paper.'
        : `You have ${insightsData.mocks.attempts} submitted attempt${insightsData.mocks.attempts === 1 ? '' : 's'} at ${insightsData.mocks.averageAccuracy}% average accuracy. Sit another one and compare the breakdown chart.`
  },
  {
    keys: ['time', 'hours', 'schedule', 'plan', 'day'],
    reply: (insightsData) =>
      insightsData.daysLeft !== null
        ? `You have ${insightsData.daysLeft} days to your target date. Keep the daily study hours from your roadmap and protect the milestone mock tests.`
        : 'Set a target date on your roadmap and I can build a schedule around it.'
  },
  {
    keys: ['formula', 'revision', 'revise', 'remember'],
    reply: () =>
      'Open Important Formulas for the topic you are revising. The sheets are print-ready, so keep a paper copy for the last week before the exam.'
  },
  {
    keys: ['notes', 'package', 'unlock', 'price'],
    reply: () =>
      'Sample notes are free. The full long notes for a subject sit behind its ₹100 subject package, which also unlocks the package expiry reminders.'
  }
];

function answer(question, insightsData) {
  const text = String(question || '').toLowerCase();
  const matched = TOPICS.find((topic) => topic.keys.some((key) => text.includes(key)));
  if (matched) return matched.reply(insightsData);
  return insightsData.nextStep
    ? `Here is what I would do next: ${insightsData.nextStep.action}`
    : 'Tell me what you are stuck on - a topic, a mock score, or a revision plan - and I will point you at the right module.';
}

module.exports = { insights, answer };
