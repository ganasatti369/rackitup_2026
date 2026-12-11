'use strict';
const db = require('../db');
const { slugify } = require('../utils/slugify');
const content = require('./learning-content');
const noteContent = require('./learning-note-content');
const noteExpansions = require('./learning-note-expansions');

const findBranch = db.prepare(
  "SELECT b.* FROM exam_branches b JOIN exams e ON e.id = b.exam_id WHERE e.slug = 'gate' AND b.code = ?"
);
const findSubject = db.prepare('SELECT * FROM subjects WHERE branch_id = ? AND slug = ?');
const findTopic = db.prepare('SELECT * FROM topics WHERE subject_id = ? AND slug = ?');

const insertLesson = db.prepare(
  `INSERT INTO lessons (topic_id, title, description, youtube_id, duration_minutes, order_index, is_free)
   VALUES (?, ?, ?, ?, ?, ?, ?)`
);
const insertNote = db.prepare(
  `INSERT INTO notes (topic_id, title, summary, body, is_premium, is_verified, order_index)
   VALUES (?, ?, ?, ?, ?, ?, ?)`
);
const insertFormula = db.prepare(
  'INSERT INTO formulas (topic_id, title, latex, note, is_verified, order_index) VALUES (?, ?, ?, ?, ?, ?)'
);
const insertQuestion = db.prepare(
  `INSERT INTO questions
     (exam_id, subject_id, topic_id, source, year, question_type, difficulty, question_text,
      options, correct_index, correct_value, tolerance, explanation, marks, is_verified)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
);
const insertPackage = db.prepare(
  `INSERT OR IGNORE INTO subject_packages (subject_id, name, price_inr, duration_days, description)
   VALUES (?, ?, ?, ?, ?)`
);
const insertTest = db.prepare(
  `INSERT INTO mock_tests
     (exam_id, branch_id, subject_id, title, test_type, duration_minutes, positive_marks,
      negative_marks, difficulty, description, is_demo)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
);
const insertTestQuestion = db.prepare(
  'INSERT INTO mock_test_questions (mock_test_id, question_id, order_index) VALUES (?, ?, ?)'
);

function questionsAlreadySeeded(branchId) {
  const row = db
    .prepare(
      `SELECT COUNT(*) AS c FROM questions q
         JOIN subjects s ON s.id = q.subject_id
        WHERE s.branch_id = ?`
    )
    .get(branchId);
  return (row ? row.c : 0) > 0;
}

/**
 * Walks one branch's content tree and inserts lessons, notes, formulas and
 * questions. Missing subject or topic names are skipped rather than throwing,
 * so the curriculum and the content file can drift without breaking a seed run.
 */
function seedBranchContent(examId, branch, branchContent) {
  const totals = { lessons: 0, notes: 0, formulas: 0, questions: 0, subjectsWithNotes: 0, skipped: [] };

  for (const [subjectName, topicMap] of Object.entries(branchContent)) {
    const subject = findSubject.get(branch.id, slugify(subjectName));
    if (!subject) {
      totals.skipped.push(`${branch.code}/${subjectName}`);
      continue;
    }

    let subjectHasNotes = false;

    for (const [topicName, topicContent] of Object.entries(topicMap)) {
      const topic = findTopic.get(subject.id, slugify(topicName));
      if (!topic) {
        totals.skipped.push(`${branch.code}/${subjectName}/${topicName}`);
        continue;
      }

      (topicContent.lessons || []).forEach((lesson, index) => {
        const youtubeId = lesson.youtubeId;
        if (typeof youtubeId !== 'string' || !/^[A-Za-z0-9_-]{11}$/.test(youtubeId)) {
          throw new Error(`Missing or invalid YouTube video ID for lesson "${lesson.title}"`);
        }
        insertLesson.run(
          topic.id,
          lesson.title,
          lesson.description || '',
          youtubeId,
          lesson.minutes || 12,
          index + 1,
          1
        );
        totals.lessons += 1;
      });

      (topicContent.notes || []).forEach((note, index) => {
        const baseSections = noteContent[note.title];
        const expansion = noteExpansions[note.title];
        if (!baseSections || !expansion) {
          throw new Error(`Missing structured note content for "${note.title}"`);
        }
        const formulas = (topicContent.formulas || []).map((formula) => ({
          title: formula.title,
          latex: formula.latex,
          note: formula.note || ''
        }));
        const examples = [baseSections.workedExample, expansion.secondSolvedExample];
        const sections = {
          ...baseSections,
          coreConcepts: expansion.coreConcepts,
          essentialFormulas: formulas,
          solvedExamples: examples,
          examTraps: baseSections.commonMistakes,
          revisionChecklist: expansion.revisionChecklist
        };
        insertNote.run(
          topic.id,
          note.title,
          sections.overview,
          JSON.stringify(sections),
          note.premium ? 1 : 0,
          note.verified === false ? 0 : 1,
          index + 1
        );
        totals.notes += 1;
        subjectHasNotes = true;
      });

      (topicContent.formulas || []).forEach((formula, index) => {
        insertFormula.run(
          topic.id,
          formula.title,
          formula.latex,
          formula.note || '',
          formula.verified === false ? 0 : 1,
          index + 1
        );
        totals.formulas += 1;
      });

      (topicContent.questions || []).forEach((question) => {
        insertQuestion.run(
          examId,
          subject.id,
          topic.id,
          question.source === 'pyq' ? 'pyq' : 'practice',
          question.year || null,
          question.type === 'numerical' ? 'numerical' : 'mcq',
          question.difficulty || 'medium',
          question.text,
          question.type === 'numerical' ? null : JSON.stringify(question.options || []),
          question.type === 'numerical' ? null : question.correctIndex,
          question.type === 'numerical' ? question.correctValue : null,
          question.tolerance || 0,
          question.explanation || '',
          question.marks || 1,
          question.verified ? 1 : 0
        );
        totals.questions += 1;
      });
    }

    if (subjectHasNotes) {
      insertPackage.run(
        subject.id,
        `${subject.name} package`,
        100,
        180,
        `Full long notes, worked examples and formula sheets for ${subject.name}.`
      );
      totals.subjectsWithNotes += 1;
    }
  }

  return totals;
}

/** Subject-level test on the richest subject, plus a short exam-level paper. */
function seedMockTests(examId, branch) {
  const bySubject = db
    .prepare(
      `SELECT q.subject_id, s.name AS subject_name, COUNT(*) AS c
         FROM questions q
         JOIN subjects s ON s.id = q.subject_id
        WHERE s.branch_id = ?
        GROUP BY q.subject_id
        ORDER BY c DESC, q.subject_id`
    )
    .all(branch.id);

  const created = [];

  if (bySubject.length > 0) {
    const top = bySubject[0];
    const subjectQuestions = db
      .prepare(
        `SELECT id FROM questions WHERE subject_id = ? AND is_active = 1 ORDER BY id LIMIT 5`
      )
      .all(top.subject_id);

    if (subjectQuestions.length > 0) {
      const info = insertTest.run(
        examId,
        branch.id,
        top.subject_id,
        `${top.subject_name} - subject test`,
        'subject',
        15,
        1,
        0.33,
        'medium',
        `A 15 minute subject-level paper on ${top.subject_name}. +1 for correct, -0.33 for wrong.`
      );
      const testId = Number(info.lastInsertRowid);
      subjectQuestions.forEach((question, index) => {
        insertTestQuestion.run(testId, question.id, index + 1);
      });
      created.push({ testId, title: `${top.subject_name} - subject test`, questions: subjectQuestions.length });
    }
  }

  const examQuestions = db
    .prepare(
      `SELECT q.id FROM questions q
         JOIN subjects s ON s.id = q.subject_id
        WHERE s.branch_id = ? AND q.is_active = 1
        ORDER BY q.id LIMIT 8`
    )
    .all(branch.id);

  if (examQuestions.length > 0) {
    const info = insertTest.run(
      examId,
      branch.id,
      null,
      `GATE ${branch.code} - full length mini mock`,
      'exam',
      30,
      1,
      0.33,
      'hard',
      `A 30 minute exam-level paper across subjects for GATE ${branch.code}. +1 for correct, -0.33 for wrong.`
    );
    const testId = Number(info.lastInsertRowid);
    examQuestions.forEach((question, index) => {
      insertTestQuestion.run(testId, question.id, index + 1);
    });
    created.push({ testId, title: `GATE ${branch.code} - mini mock`, questions: examQuestions.length });
  }

  return created;
}

const seedLearning = db.transaction(() => {
  const exam = db.prepare("SELECT * FROM exams WHERE slug = 'gate'").get();
  if (!exam) throw new Error('GATE exam missing. Seed the curriculum first.');

  const summary = { branches: [], tests: [], skipped: [] };

  for (const [code, branchContent] of Object.entries(content)) {
    const branch = findBranch.get(code);
    if (!branch) {
      summary.skipped.push(`branch ${code}`);
      continue;
    }

    if (questionsAlreadySeeded(branch.id)) {
      summary.branches.push({ code, skipped: true });
      continue;
    }

    const totals = seedBranchContent(exam.id, branch, branchContent);
    const tests = seedMockTests(exam.id, branch);

    summary.branches.push({ code, ...totals });
    summary.tests.push(...tests);
  }

  return summary;
});

module.exports = { seedLearning };
