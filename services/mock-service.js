'use strict';
const db = require('../db');
const quizService = require('./quiz-service');

const testStmt = db.prepare(
  `SELECT mt.*, e.name AS exam_name, e.slug AS exam_slug,
          b.name AS branch_name, b.code AS branch_code,
          s.name AS subject_name
     FROM mock_tests mt
     JOIN exams e ON e.id = mt.exam_id
LEFT JOIN exam_branches b ON b.id = mt.branch_id
LEFT JOIN subjects s ON s.id = mt.subject_id
    WHERE mt.id = ? AND mt.is_active = 1`
);

const testQuestionStmt = db.prepare(
  `SELECT q.*, t.name AS topic_name, s.name AS subject_name
     FROM mock_test_questions mtq
     JOIN questions q ON q.id = mtq.question_id
LEFT JOIN topics t ON t.id = q.topic_id
LEFT JOIN subjects s ON s.id = q.subject_id
    WHERE mtq.mock_test_id = ?
    ORDER BY mtq.order_index, mtq.id`
);

const attemptStmt = db.prepare(
  `SELECT * FROM mock_test_attempts WHERE id = ? AND user_id = ?`
);

const openAttemptStmt = db.prepare(
  `SELECT * FROM mock_test_attempts
    WHERE user_id = ? AND mock_test_id = ? AND status = 'in_progress'
    ORDER BY id DESC LIMIT 1`
);

/** SQLite stores `datetime('now')` as UTC without a zone marker. */
function parseSqliteUtc(value) {
  if (!value) return null;
  return Date.parse(`${String(value).replace(' ', 'T')}Z`);
}

function hydrateQuestion(row) {
  let options = [];
  if (row.options) {
    try {
      const parsed = JSON.parse(row.options);
      if (Array.isArray(parsed)) options = parsed;
    } catch (err) {
      options = [];
    }
  }
  return { ...row, optionList: options };
}

function listTests({ examId, branchId, userId }) {
  const tests = db
    .prepare(
      `SELECT mt.*, s.name AS subject_name,
              (SELECT COUNT(*) FROM mock_test_questions mtq WHERE mtq.mock_test_id = mt.id) AS question_count
         FROM mock_tests mt
    LEFT JOIN subjects s ON s.id = mt.subject_id
        WHERE mt.is_active = 1 AND mt.exam_id = ?
          AND (mt.branch_id IS NULL OR mt.branch_id = ?)
        ORDER BY mt.test_type, mt.id`
    )
    .all(examId || -1, branchId || -1);

  const bestStmt = db.prepare(
    `SELECT MAX(score) AS best, COUNT(*) AS attempts
       FROM mock_test_attempts
      WHERE user_id = ? AND mock_test_id = ? AND status = 'submitted'`
  );
  const openStmt = db.prepare(
    `SELECT id FROM mock_test_attempts
      WHERE user_id = ? AND mock_test_id = ? AND status = 'in_progress'
      ORDER BY id DESC LIMIT 1`
  );

  return tests.map((test) => {
    const best = bestStmt.get(userId, test.id);
    const open = openStmt.get(userId, test.id);
    return {
      ...test,
      best_score: best && best.best !== null ? best.best : null,
      attempt_count: best ? best.attempts : 0,
      open_attempt_id: open ? open.id : null
    };
  });
}

function getTest(testId) {
  return testStmt.get(testId) || null;
}

function testQuestions(testId) {
  return testQuestionStmt.all(testId).map(hydrateQuestion);
}

function getAttempt(userId, attemptId) {
  return attemptStmt.get(attemptId, userId) || null;
}

/** Resumes an open attempt or opens a new one, so a refresh never burns a test. */
const startOrResume = db.transaction((userId, testId) => {
  const open = openAttemptStmt.get(userId, testId);
  if (open) return open;

  const info = db
    .prepare('INSERT INTO mock_test_attempts (user_id, mock_test_id) VALUES (?, ?)')
    .run(userId, testId);

  return attemptStmt.get(Number(info.lastInsertRowid), userId);
});

function elapsedSeconds(attempt) {
  const started = parseSqliteUtc(attempt.started_at) || Date.now();
  return Math.max(0, Math.floor((Date.now() - started) / 1000));
}

function remainingSeconds(attempt, test) {
  return Math.max(0, test.duration_minutes * 60 - elapsedSeconds(attempt));
}

function readAnswer(body, question) {
  if (question.question_type === 'numerical') {
    const raw = body[`q_${question.id}_value`];
    if (raw === undefined || String(raw).trim() === '') return { selectedIndex: null, numericalValue: null };
    return { selectedIndex: null, numericalValue: Number(raw) };
  }
  const raw = body[`q_${question.id}_option`];
  if (raw === undefined || String(raw) === '') return { selectedIndex: null, numericalValue: null };
  return { selectedIndex: Number(raw), numericalValue: null };
}

/**
 * Grades and closes an attempt. Marking follows the test's own scheme:
 * +positive for a correct answer, -negative for a wrong one, 0 for unattempted.
 */
const submitAttempt = db.transaction((userId, attempt, test, body, { autoSubmitted = false } = {}) => {
  const questions = testQuestions(test.id);
  const review = [];

  let score = 0;
  let correct = 0;
  let wrong = 0;
  let unattempted = 0;

  const insertAnswer = db.prepare(
    `INSERT INTO question_attempts
       (user_id, question_id, attempt_id, context, selected_index, numerical_value, is_correct)
     VALUES (?, ?, ?, 'mock', ?, ?, ?)`
  );

  for (const question of questions) {
    const { selectedIndex, numericalValue } = readAnswer(body, question);
    const result = quizService.grade(question, { selectedIndex, numericalValue });

    if (!result.answered) {
      unattempted += 1;
    } else if (result.isCorrect) {
      correct += 1;
      score += Number(test.positive_marks);
    } else {
      wrong += 1;
      score -= Number(test.negative_marks);
    }

    insertAnswer.run(
      userId,
      question.id,
      attempt.id,
      selectedIndex,
      numericalValue,
      result.isCorrect ? 1 : 0
    );

    review.push({
      questionId: question.id,
      selectedIndex,
      numericalValue,
      isCorrect: result.isCorrect,
      answered: result.answered
    });
  }

  const attempted = correct + wrong;
  const accuracy = attempted ? Math.round((correct / attempted) * 1000) / 10 : 0;
  const totalMarks = Math.round(questions.length * Number(test.positive_marks) * 100) / 100;
  const timeTaken = elapsedSeconds(attempt);

  db.prepare(
    `UPDATE mock_test_attempts
        SET submitted_at = datetime('now'),
            status = 'submitted',
            auto_submitted = ?,
            score = ?,
            total_marks = ?,
            correct_count = ?,
            wrong_count = ?,
            unattempted_count = ?,
            accuracy = ?,
            time_taken_seconds = ?,
            answers_json = ?
      WHERE id = ?`
  ).run(
    autoSubmitted ? 1 : 0,
    Math.round(score * 100) / 100,
    totalMarks,
    correct,
    wrong,
    unattempted,
    accuracy,
    timeTaken,
    JSON.stringify(review),
    attempt.id
  );

  return { score: Math.round(score * 100) / 100, correct, wrong, unattempted, accuracy, totalMarks, timeTaken };
});

function attemptReview(attempt, test) {
  const questions = testQuestions(test.id);
  let stored = [];
  try {
    stored = JSON.parse(attempt.answers_json || '[]');
  } catch (err) {
    stored = [];
  }
  const byId = new Map(stored.map((row) => [row.questionId, row]));

  return questions.map((question) => {
    const saved = byId.get(question.id) || { selectedIndex: null, numericalValue: null, isCorrect: false };
    return {
      ...question,
      selectedIndex: saved.selectedIndex,
      numericalValue: saved.numericalValue,
      isCorrect: Boolean(saved.isCorrect),
      answered: saved.selectedIndex !== null || saved.numericalValue !== null
    };
  });
}

/** Chart-ready breakdown by subject and by difficulty. */
function breakdown(attempt, test) {
  const review = attemptReview(attempt, test);

  const subjects = new Map();
  const difficulties = { easy: { correct: 0, wrong: 0, unattempted: 0 }, medium: { correct: 0, wrong: 0, unattempted: 0 }, hard: { correct: 0, wrong: 0, unattempted: 0 } };

  for (const question of review) {
    const key = question.subject_name || 'Unassigned';
    if (!subjects.has(key)) subjects.set(key, { correct: 0, wrong: 0, unattempted: 0 });
    const bucket = subjects.get(key);
    if (!question.answered) bucket.unattempted += 1;
    else if (question.isCorrect) bucket.correct += 1;
    else bucket.wrong += 1;

    const diff = difficulties[question.difficulty] || difficulties.medium;
    if (!question.answered) diff.unattempted += 1;
    else if (question.isCorrect) diff.correct += 1;
    else diff.wrong += 1;
  }

  const labels = [...subjects.keys()];

  return {
    score: {
      score: attempt.score,
      totalMarks: attempt.total_marks,
      correct: attempt.correct_count,
      wrong: attempt.wrong_count,
      unattempted: attempt.unattempted_count,
      accuracy: attempt.accuracy
    },
    subjects: {
      labels,
      correct: labels.map((label) => subjects.get(label).correct),
      wrong: labels.map((label) => subjects.get(label).wrong),
      unattempted: labels.map((label) => subjects.get(label).unattempted)
    },
    difficulties: {
      labels: ['Easy', 'Medium', 'Hard'],
      correct: [difficulties.easy.correct, difficulties.medium.correct, difficulties.hard.correct],
      wrong: [difficulties.easy.wrong, difficulties.medium.wrong, difficulties.hard.wrong],
      unattempted: [
        difficulties.easy.unattempted,
        difficulties.medium.unattempted,
        difficulties.hard.unattempted
      ]
    }
  };
}

function recentAttempts(userId, limit = 5) {
  return db
    .prepare(
      `SELECT a.*, mt.title, mt.test_type
         FROM mock_test_attempts a
         JOIN mock_tests mt ON mt.id = a.mock_test_id
        WHERE a.user_id = ? AND a.status = 'submitted'
        ORDER BY a.id DESC
        LIMIT ?`
    )
    .all(userId, limit);
}

module.exports = {
  listTests,
  getTest,
  testQuestions,
  getAttempt,
  startOrResume,
  remainingSeconds,
  elapsedSeconds,
  submitAttempt,
  attemptReview,
  breakdown,
  recentAttempts,
  parseSqliteUtc
};
