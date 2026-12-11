'use strict';
const db = require('../db');

const listCategoriesStmt = db.prepare(
  `SELECT c.*, (SELECT COUNT(*) FROM exams e WHERE e.category_id = c.id AND e.is_active = 1) AS exam_count
     FROM exam_categories c
    WHERE c.is_active = 1
    ORDER BY c.sort_order, c.id`
);

const listExamsStmt = db.prepare(
  `SELECT e.*, c.name AS category_name, c.slug AS category_slug
     FROM exams e
     JOIN exam_categories c ON c.id = e.category_id
    WHERE e.is_active = 1
    ORDER BY c.sort_order, e.name`
);

const examByIdStmt = db.prepare('SELECT * FROM exams WHERE id = ? AND is_active = 1');
const examBySlugStmt = db.prepare('SELECT * FROM exams WHERE slug = ? AND is_active = 1');
const branchesStmt = db.prepare(
  'SELECT * FROM exam_branches WHERE exam_id = ? AND is_active = 1 ORDER BY code'
);
const branchByIdStmt = db.prepare('SELECT * FROM exam_branches WHERE id = ?');
const subjectsStmt = db.prepare(
  'SELECT id, name, weightage_percent, order_index FROM subjects WHERE branch_id = ? ORDER BY order_index, id'
);
const topicsStmt = db.prepare(
  `SELECT id, name, difficulty, est_hours, is_high_weightage, order_index
     FROM topics WHERE subject_id = ? ORDER BY order_index, id`
);
const subtopicsStmt = db.prepare(
  'SELECT id, name, est_minutes, order_index FROM subtopics WHERE topic_id = ? ORDER BY order_index, id'
);

function listCategories() {
  return listCategoriesStmt.all();
}

/** Categories with their exams attached - used by onboarding step 2. */
function categoriesWithExams() {
  const exams = listExamsStmt.all();
  return listCategories().map((category) => ({
    ...category,
    exams: exams.filter((exam) => exam.category_id === category.id)
  }));
}

function listExams() {
  return listExamsStmt.all();
}

function getExamById(id) {
  return examByIdStmt.get(id);
}

function getExamBySlug(slug) {
  return examBySlugStmt.get(slug);
}

function branchesForExam(examId) {
  return branchesStmt.all(examId);
}

function getBranch(branchId) {
  return branchByIdStmt.get(branchId);
}

/** Every exam needs at least one branch so plan generation has a uniform input. */
function defaultBranch(examId) {
  return branchesStmt.all(examId)[0] || null;
}

/**
 * Curriculum tree for one branch: subjects -> topics (subtopics are fetched only
 * when a view needs them, to keep the plan generator's input small).
 */
function buildCurriculum(branchId) {
  return subjectsStmt.all(branchId).map((subject) => ({
    subjectId: subject.id,
    subjectName: subject.name,
    weightage: subject.weightage_percent,
    topics: topicsStmt.all(subject.id).map((topic) => ({
      id: topic.id,
      name: topic.name,
      difficulty: topic.difficulty,
      estHours: topic.est_hours,
      isHighWeightage: topic.is_high_weightage,
      orderIndex: topic.order_index
    }))
  }));
}

function subjectsWithTopics(branchId) {
  return subjectsStmt.all(branchId).map((subject) => ({
    ...subject,
    topics: topicsStmt.all(subject.id).map((topic) => ({
      ...topic,
      subtopics: subtopicsStmt.all(topic.id)
    }))
  }));
}

function getSelectedExams(userId) {
  return db
    .prepare(
      `SELECT use.id AS selection_id, use.exam_id, use.branch_id, use.is_primary,
              e.name AS exam_name, e.short_name, e.slug AS exam_slug, e.description,
              e.eligibility, e.exam_pattern, e.syllabus_summary, e.exam_mode,
              e.conducting_body, e.exam_frequency, e.difficulty_level,
              e.data_status, e.demo_note,
              b.name AS branch_name, b.code AS branch_code,
              c.name AS category_name, c.icon AS category_icon, c.accent AS category_accent
         FROM user_selected_exams use
         JOIN exams e ON e.id = use.exam_id
         JOIN exam_categories c ON c.id = e.category_id
    LEFT JOIN exam_branches b ON b.id = use.branch_id
        WHERE use.user_id = ?
        ORDER BY use.is_primary DESC, c.sort_order, e.name`
    )
    .all(userId);
}

module.exports = {
  listCategories,
  categoriesWithExams,
  listExams,
  getExamById,
  getExamBySlug,
  branchesForExam,
  getBranch,
  defaultBranch,
  buildCurriculum,
  subjectsWithTopics,
  getSelectedExams
};
