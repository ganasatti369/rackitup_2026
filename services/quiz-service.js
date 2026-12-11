'use strict';
const db = require('../db');

const questionStmt = db.prepare('SELECT * FROM questions WHERE id = ? AND is_active = 1');

const insertAttempt = db.prepare(
  `INSERT INTO question_attempts
     (user_id, question_id, attempt_id, context, selected_index, numerical_value, is_correct)
   VALUES (?, ?, ?, ?, ?, ?, ?)`
);

const lastAttemptStmt = db.prepare(
  `SELECT * FROM question_attempts
    WHERE user_id = ? AND question_id = ?
    ORDER BY id DESC LIMIT 1`
);

const NUMERIC_TOLERANCE = 0.01;

function parseOptions(row) {
  if (!row || !row.options) return [];
  try {
    const parsed = JSON.parse(row.options);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function hydrate(row) {
  if (!row) return null;
  return { ...row, optionList: parseOptions(row) };
}

/**
 * Builds the WHERE clause shared by the list and count queries.
 * Questions are scoped to a branch through their subject, which is what keeps
 * GATE ECE and GATE CSE practice sets from bleeding into each other.
 */
function buildScope({ branchId, examId, subjectId, subjectIds, topicId, year, difficulty, source }) {
  const where = ['q.is_active = 1'];
  const params = [];

  if (branchId) {
    where.push('s.branch_id = ?');
    params.push(branchId);
  }
  if (examId) {
    where.push('q.exam_id = ?');
    params.push(examId);
  }
  if (subjectId) {
    where.push('q.subject_id = ?');
    params.push(subjectId);
  }
  if (Array.isArray(subjectIds)) {
    const allowedSubjectIds = subjectIds.filter((id) => Number.isInteger(id) && id > 0);
    if (!allowedSubjectIds.length) {
      where.push('1 = 0');
    } else {
      where.push(`q.subject_id IN (${allowedSubjectIds.map(() => '?').join(', ')})`);
      params.push(...allowedSubjectIds);
    }
  }
  if (topicId) {
    where.push('q.topic_id = ?');
    params.push(topicId);
  }
  if (year) {
    where.push('q.year = ?');
    params.push(year);
  }
  if (difficulty) {
    where.push('q.difficulty = ?');
    params.push(difficulty);
  }
  if (source) {
    where.push('q.source = ?');
    params.push(source);
  }

  return { clause: where.join(' AND '), params };
}

const FROM = `FROM questions q
  LEFT JOIN subjects s ON s.id = q.subject_id
  LEFT JOIN topics t ON t.id = q.topic_id`;

function listQuestions(filters) {
  const { clause, params } = buildScope(filters);
  const limit = Math.min(50, Math.max(1, Number(filters.limit) || 10));
  const offset = Math.max(0, Number(filters.offset) || 0);

  const rows = db
    .prepare(
      `SELECT q.*, s.name AS subject_name, t.name AS topic_name
       ${FROM}
       WHERE ${clause}
       ORDER BY q.source DESC, q.year DESC, q.id
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  return rows.map(hydrate);
}

function countQuestions(filters) {
  const { clause, params } = buildScope(filters);
  const row = db.prepare(`SELECT COUNT(*) AS c ${FROM} WHERE ${clause}`).get(...params);
  return row ? row.c : 0;
}

function getQuestion(id) {
  return hydrate(questionStmt.get(id));
}

/** Subjects, topics and years available for the filter bar. */
function filterOptions({ branchId, examId }) {
  const subjects = db
    .prepare(
      `SELECT DISTINCT s.id, s.name
         FROM subjects s
         JOIN questions q ON q.subject_id = s.id
        WHERE s.branch_id = ? AND q.is_active = 1
        ORDER BY s.order_index, s.id`
    )
    .all(branchId || -1);

  const topics = db
    .prepare(
      `SELECT DISTINCT t.id, t.name, t.subject_id
         FROM topics t
         JOIN questions q ON q.topic_id = t.id
         JOIN subjects s ON s.id = t.subject_id
        WHERE s.branch_id = ? AND q.is_active = 1
        ORDER BY t.order_index, t.id`
    )
    .all(branchId || -1);

  const years = db
    .prepare(
      `SELECT DISTINCT q.year
         FROM questions q
         JOIN subjects s ON s.id = q.subject_id
        WHERE s.branch_id = ? AND q.source = 'pyq' AND q.year IS NOT NULL AND q.is_active = 1
        ORDER BY q.year DESC`
    )
    .all(branchId || -1)
    .map((row) => row.year);

  const total = db
    .prepare(
      `SELECT COUNT(*) AS c FROM questions q
         JOIN subjects s ON s.id = q.subject_id
        WHERE s.branch_id = ? AND q.exam_id = ? AND q.is_active = 1`
    )
    .get(branchId || -1, examId || -1);

  return { subjects, topics, years, total: total ? total.c : 0 };
}

/**
 * Grades one answer. Numerical answers pass when they land inside the question's
 * tolerance, which is how GATE-style numerical questions are actually marked.
 */
function grade(question, { selectedIndex = null, numericalValue = null } = {}) {
  if (!question) return { isCorrect: false, answered: false };

  if (question.question_type === 'numerical') {
    if (numericalValue === null || numericalValue === undefined || Number.isNaN(Number(numericalValue))) {
      return { isCorrect: false, answered: false };
    }
    const tolerance = question.tolerance > 0 ? question.tolerance : NUMERIC_TOLERANCE;
    const isCorrect = Math.abs(Number(numericalValue) - Number(question.correct_value)) <= tolerance;
    return { isCorrect, answered: true, expected: question.correct_value };
  }

  if (selectedIndex === null || selectedIndex === undefined || selectedIndex === '') {
    return { isCorrect: false, answered: false };
  }
  const isCorrect = Number(selectedIndex) === Number(question.correct_index);
  return { isCorrect, answered: true, expected: question.correct_index };
}

function recordAttempt({ userId, questionId, attemptId = null, context, selectedIndex, numericalValue, isCorrect }) {
  insertAttempt.run(
    userId,
    questionId,
    attemptId,
    context,
    selectedIndex === null || selectedIndex === undefined || selectedIndex === '' ? null : Number(selectedIndex),
    numericalValue === null || numericalValue === undefined || numericalValue === '' ? null : Number(numericalValue),
    isCorrect ? 1 : 0
  );
}

function lastAttemptFor(userId, questionId) {
  return lastAttemptStmt.get(userId, questionId) || null;
}

/** Practice accuracy, used by the mentor page and the profile. */
function practiceStats(userId) {
  const row = db
    .prepare(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) AS correct
         FROM question_attempts
        WHERE user_id = ? AND context <> 'mock'`
    )
    .get(userId);

  const total = row.total || 0;
  const correct = row.correct || 0;
  return { total, correct, accuracy: total ? Math.round((correct / total) * 100) : 0 };
}

module.exports = {
  listQuestions,
  countQuestions,
  getQuestion,
  filterOptions,
  grade,
  recordAttempt,
  lastAttemptFor,
  practiceStats
};
