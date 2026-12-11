'use strict';
const db = require('../db');
const planService = require('./plan-service');
const progressService = require('./progress-service');

const examByIdStmt = db.prepare('SELECT * FROM exams WHERE id = ?');
const branchByIdStmt = db.prepare('SELECT * FROM exam_branches WHERE id = ?');

const primarySelectionStmt = db.prepare(
  `SELECT e.*, b.id AS branch_id, b.name AS branch_name, b.code AS branch_code
     FROM user_selected_exams use
     JOIN exams e ON e.id = use.exam_id
LEFT JOIN exam_branches b ON b.id = use.branch_id
    WHERE use.user_id = ?
    ORDER BY use.is_primary DESC, use.id
    LIMIT 1`
);

const subjectListStmt = db.prepare(
  `SELECT id, name, weightage_percent, order_index
     FROM subjects WHERE branch_id = ? ORDER BY order_index, id`
);

const topicDetailStmt = db.prepare(
  `SELECT t.*, s.name AS subject_name, s.id AS subject_id, s.branch_id
     FROM topics t JOIN subjects s ON s.id = t.subject_id
    WHERE t.id = ?`
);

const lessonFeedStmt = db.prepare(
  `SELECT l.*, t.name AS topic_name, t.order_index AS topic_order,
          s.id AS subject_id, s.name AS subject_name, s.order_index AS subject_order,
          COALESCE(lp.status, 'pending') AS progress_status
     FROM lessons l
     JOIN topics t ON t.id = l.topic_id
     JOIN subjects s ON s.id = t.subject_id
LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
    WHERE s.branch_id = ?
    ORDER BY s.order_index, s.id, t.order_index, t.id, l.order_index, l.id`
);

const lessonStmt = db.prepare(
  `SELECT l.*, t.name AS topic_name, s.id AS subject_id, s.name AS subject_name
     FROM lessons l
     JOIN topics t ON t.id = l.topic_id
     JOIN subjects s ON s.id = t.subject_id
    WHERE l.id = ?`
);

const noteFeedStmt = db.prepare(
  `SELECT n.*, t.name AS topic_name, s.id AS subject_id, s.name AS subject_name,
          s.order_index AS subject_order, t.order_index AS topic_order
     FROM notes n
     JOIN topics t ON t.id = n.topic_id
     JOIN subjects s ON s.id = t.subject_id
    WHERE s.branch_id = ?
    ORDER BY s.order_index, s.id, t.order_index, t.id, n.order_index, n.id`
);

const noteStmt = db.prepare(
  `SELECT n.*, t.name AS topic_name, s.id AS subject_id, s.name AS subject_name,
          s.branch_id AS branch_id, b.exam_id AS exam_id
     FROM notes n
     JOIN topics t ON t.id = n.topic_id
     JOIN subjects s ON s.id = t.subject_id
     JOIN exam_branches b ON b.id = s.branch_id
    WHERE n.id = ?`
);

const formulaFeedStmt = db.prepare(
  `SELECT f.*, t.name AS topic_name, s.id AS subject_id, s.name AS subject_name,
          s.order_index AS subject_order, t.order_index AS topic_order
     FROM formulas f
     JOIN topics t ON t.id = f.topic_id
     JOIN subjects s ON s.id = t.subject_id
    WHERE s.branch_id = ?
    ORDER BY s.order_index, s.id, t.order_index, t.id, f.order_index, f.id`
);

function countOf(sql, ...params) {
  const row = db.prepare(sql).get(...params);
  return row ? row.c || 0 : 0;
}

/**
 * The exam + branch the student is currently preparing for: the active plan wins,
 * otherwise the primary selection made during onboarding.
 */
function activeContext(userId) {
  const plan = planService.getActivePlan(userId);
  if (plan) {
    const exam = examByIdStmt.get(plan.exam_id);
    const branch = plan.branch_id ? branchByIdStmt.get(plan.branch_id) : null;
    return { plan, exam, branch, examId: plan.exam_id, branchId: plan.branch_id || null };
  }

  const selection = primarySelectionStmt.get(userId);
  if (!selection) return { plan: null, exam: null, branch: null, examId: null, branchId: null };

  const branch = selection.branch_id ? branchByIdStmt.get(selection.branch_id) : null;
  return { plan: null, exam: selection, branch, examId: selection.id, branchId: selection.branch_id || null };
}

function subjectsForBranch(branchId) {
  if (!branchId) return [];
  return subjectListStmt.all(branchId);
}

function getTopicDetail(topicId) {
  return topicDetailStmt.get(topicId) || null;
}

/** Lessons for a branch, grouped subject -> topic -> lesson, with this user's progress. */
function lessonFeed(userId, branchId, { subjectId = null, topicId = null } = {}) {
  if (!branchId) return { subjects: [], flat: [], stats: { total: 0, completed: 0, percent: 0 } };

  const rows = lessonFeedStmt.all(userId, branchId);
  const filtered = rows.filter(
    (row) => (!subjectId || row.subject_id === subjectId) && (!topicId || row.topic_id === topicId)
  );

  const subjects = [];
  const bySubject = new Map();

  for (const row of filtered) {
    let subject = bySubject.get(row.subject_id);
    if (!subject) {
      subject = { id: row.subject_id, name: row.subject_name, topics: [], byTopic: new Map() };
      bySubject.set(row.subject_id, subject);
      subjects.push(subject);
    }

    let topic = subject.byTopic.get(row.topic_id);
    if (!topic) {
      topic = { id: row.topic_id, name: row.topic_name, lessons: [] };
      subject.byTopic.set(row.topic_id, topic);
      subject.topics.push(topic);
    }

    topic.lessons.push({
      ...row,
      completed: row.progress_status === 'completed'
    });
  }

  subjects.forEach((subject) => {
    subject.topics.forEach((topic) => {
      topic.completed = topic.lessons.filter((lesson) => lesson.completed).length;
      topic.total = topic.lessons.length;
    });
    delete subject.byTopic;
  });

  const all = rows;
  const completed = all.filter((row) => row.progress_status === 'completed').length;

  return {
    subjects,
    flat: filtered,
    stats: {
      total: all.length,
      completed,
      percent: all.length ? Math.round((completed / all.length) * 100) : 0
    }
  };
}

function nextLesson(userId, branchId) {
  if (!branchId) return null;
  const rows = lessonFeedStmt.all(userId, branchId);
  return rows.find((row) => row.progress_status !== 'completed') || null;
}

function lessonById(lessonId) {
  return lessonStmt.get(lessonId) || null;
}

/** Marks a lesson complete / incomplete and reports the topic-level roll-up. */
const setLessonStatus = db.transaction((userId, lessonId, status) => {
  db.prepare(
    `INSERT INTO lesson_progress (user_id, lesson_id, status, completed_at, updated_at)
     VALUES (?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id, lesson_id) DO UPDATE SET
       status = excluded.status,
       completed_at = excluded.completed_at,
       updated_at = excluded.updated_at`
  ).run(userId, lessonId, status, status === 'completed' ? new Date().toISOString() : null);

  const lesson = lessonById(lessonId);
  if (!lesson) return null;

  const roll = db
    .prepare(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN lp.status = 'completed' THEN 1 ELSE 0 END) AS done
         FROM lessons l
    LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
        WHERE l.topic_id = ?`
    )
    .get(userId, lesson.topic_id);

  const total = roll.total || 0;
  const done = roll.done || 0;
  const allDone = total > 0 && done === total;

  // A fully watched topic feeds the roadmap, which is what drives "Next Step for You".
  if (lesson.topic_id) {
    const plan = planService.getActivePlan(userId);
    if (plan) {
      const node = db
        .prepare(
          `SELECT id, status FROM roadmap_nodes
            WHERE study_plan_id = ? AND topic_id = ? AND node_type = 'topic'
            LIMIT 1`
        )
        .get(plan.id, lesson.topic_id);

      if (node && allDone && node.status !== 'completed') {
        progressService.toggleNode(userId, plan.id, node.id);
      } else if (node && !allDone && node.status === 'completed') {
        progressService.toggleNode(userId, plan.id, node.id);
      }
    }
  }

  return { lesson, topic: { total, done, percent: total ? Math.round((done / total) * 100) : 0 } };
});

/** Notes for a branch with a lock flag derived from the subject's package. */
function noteFeed(branchId, unlockedSubjectIds, { subjectId = null, topicId = null } = {}) {
  if (!branchId) return { subjects: [], stats: { total: 0, free: 0, locked: 0 } };

  const rows = noteFeedStmt
    .all(branchId)
    .filter((row) => (!subjectId || row.subject_id === subjectId) && (!topicId || row.topic_id === topicId));

  const subjects = [];
  const bySubject = new Map();
  let free = 0;
  let locked = 0;

  for (const row of rows) {
    const isLocked = !unlockedSubjectIds.has(row.subject_id);
    if (isLocked) locked += 1;
    else free += 1;

    let subject = bySubject.get(row.subject_id);
    if (!subject) {
      subject = {
        id: row.subject_id,
        name: row.subject_name,
        unlocked: unlockedSubjectIds.has(row.subject_id),
        topics: [],
        byTopic: new Map()
      };
      bySubject.set(row.subject_id, subject);
      subjects.push(subject);
    }

    let topic = subject.byTopic.get(row.topic_id);
    if (!topic) {
      topic = { id: row.topic_id, name: row.topic_name, notes: [] };
      subject.byTopic.set(row.topic_id, topic);
      subject.topics.push(topic);
    }

    topic.notes.push({ ...row, isLocked });
  }

  subjects.forEach((subject) => subject.topics.forEach((topic) => delete topic.byTopic));

  return { subjects, stats: { total: rows.length, free, locked } };
}

function noteById(noteId) {
  return noteStmt.get(noteId) || null;
}

function formulaFeed(branchId, { subjectId = null, topicId = null } = {}) {
  if (!branchId) return { subjects: [], stats: { total: 0 } };

  const rows = formulaFeedStmt
    .all(branchId)
    .filter((row) => (!subjectId || row.subject_id === subjectId) && (!topicId || row.topic_id === topicId));

  const subjects = [];
  const bySubject = new Map();

  for (const row of rows) {
    let subject = bySubject.get(row.subject_id);
    if (!subject) {
      subject = { id: row.subject_id, name: row.subject_name, topics: [], byTopic: new Map() };
      bySubject.set(row.subject_id, subject);
      subjects.push(subject);
    }

    let topic = subject.byTopic.get(row.topic_id);
    if (!topic) {
      topic = { id: row.topic_id, name: row.topic_name, formulas: [] };
      subject.byTopic.set(row.topic_id, topic);
      subject.topics.push(topic);
    }

    topic.formulas.push(row);
  }

  subjects.forEach((subject) => subject.topics.forEach((topic) => delete topic.byTopic));

  return { subjects, stats: { total: rows.length } };
}

/**
 * The single recommended action. Reads the roadmap first so the dashboard, the
 * roadmap and the video feed all agree on what "next" means.
 */
function nextStep(userId, context) {
  const { plan, branchId } = context;

  let topic = null;
  let source = 'roadmap';

  if (plan) {
    const node = progressService.nextActionNode(plan.id);
    if (node && node.topic_id) topic = getTopicDetail(node.topic_id);
  }

  if (!topic && branchId) {
    const lesson = nextLesson(userId, branchId);
    if (lesson) {
      topic = getTopicDetail(lesson.topic_id);
      source = 'video';
    }
  }

  if (!topic) return null;

  const lessonCount = countOf('SELECT COUNT(*) AS c FROM lessons WHERE topic_id = ?', topic.id);
  const noteCount = countOf('SELECT COUNT(*) AS c FROM notes WHERE topic_id = ?', topic.id);
  const questionCount = countOf(
    'SELECT COUNT(*) AS c FROM questions WHERE topic_id = ? AND is_active = 1',
    topic.id
  );

  const parts = [];
  if (lessonCount) parts.push(lessonCount === 1 ? 'watch the lesson' : `watch the ${lessonCount} lessons`);
  if (noteCount) parts.push('read the notes');
  if (questionCount) parts.push(`solve ${questionCount} practice question${questionCount === 1 ? '' : 's'}`);

  return {
    topic,
    source,
    lessonCount,
    noteCount,
    questionCount,
    title: `Today, complete ${topic.name}`,
    action: parts.length
      ? `${topic.name}: ${parts.join(', ')}.`
      : `${topic.name}: revise the theory and attempt a short quiz.`,
    href: `/learning/videos?topic=${topic.id}`
  };
}

/** Where "Continue watching" should resume, plus a completion percentage. */
function continueLearning(userId, branchId) {
  const lesson = nextLesson(userId, branchId);
  const feed = lessonFeed(userId, branchId);

  if (!lesson) {
    return { lesson: null, percent: feed.stats.percent, stats: feed.stats };
  }

  const topicRoll = db
    .prepare(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN lp.status = 'completed' THEN 1 ELSE 0 END) AS done
         FROM lessons l
    LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
        WHERE l.topic_id = ?`
    )
    .get(userId, lesson.topic_id);

  const total = topicRoll.total || 0;
  const done = topicRoll.done || 0;

  return {
    lesson,
    percent: total ? Math.round((done / total) * 100) : 0,
    topicDone: done,
    topicTotal: total,
    stats: feed.stats
  };
}

/** Counts for the eight quick cards. */
function moduleCounts(userId, context, unlockedSubjectIds) {
  const { exam, branchId } = context;
  const feed = lessonFeed(userId, branchId);

  const notes = countOf(
    `SELECT COUNT(*) AS c FROM notes n
       JOIN topics t ON t.id = n.topic_id
       JOIN subjects s ON s.id = t.subject_id
      WHERE s.branch_id = ?`,
    branchId || -1
  );

  const formulas = countOf(
    `SELECT COUNT(*) AS c FROM formulas f
       JOIN topics t ON t.id = f.topic_id
       JOIN subjects s ON s.id = t.subject_id
      WHERE s.branch_id = ?`,
    branchId || -1
  );

  const practice = countOf(
    `SELECT COUNT(*) AS c FROM questions q
       JOIN subjects s ON s.id = q.subject_id
      WHERE s.branch_id = ? AND q.source = 'practice' AND q.is_active = 1`,
    branchId || -1
  );

  const pyqs = countOf(
    `SELECT COUNT(*) AS c FROM questions q
       JOIN subjects s ON s.id = q.subject_id
      WHERE s.branch_id = ? AND q.source = 'pyq' AND q.is_active = 1`,
    branchId || -1
  );

  const mocks = countOf(
    `SELECT COUNT(*) AS c FROM mock_tests
      WHERE is_active = 1 AND exam_id = ? AND (branch_id IS NULL OR branch_id = ?)`,
    context.examId || -1,
    branchId || -1
  );

  const subjects = subjectsForBranch(branchId);
  const unlockedCount = subjects.filter((subject) => unlockedSubjectIds.has(subject.id)).length;

  return {
    examDetails: { value: exam ? exam.exam_mode : '-', label: 'View' },
    videos: { value: feed.stats.total, meta: `${feed.stats.completed} completed`, label: 'Video lessons' },
    notes: { value: notes, meta: `${unlockedCount}/${subjects.length} subjects unlocked`, label: 'Notes' },
    formulas: { value: formulas, meta: 'Print ready', label: 'Important formulas' },
    practice: { value: practice, meta: 'Instant feedback', label: 'Practice questions' },
    pyqs: { value: pyqs, meta: 'Verified tags', label: 'Previous year questions' },
    mockTests: { value: mocks, meta: 'Timed', label: 'Mock tests' },
    aiMentor: { value: 'AI', meta: 'Personalised', label: 'AI Mentor' }
  };
}

module.exports = {
  activeContext,
  subjectsForBranch,
  getTopicDetail,
  lessonFeed,
  nextLesson,
  lessonById,
  setLessonStatus,
  noteFeed,
  noteById,
  formulaFeed,
  nextStep,
  continueLearning,
  moduleCounts
};
