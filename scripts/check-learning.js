'use strict';
const db = require('../db');

const counts = {
  lessons: db.prepare('SELECT COUNT(*) AS c FROM lessons').get().c,
  notes: db.prepare('SELECT COUNT(*) AS c FROM notes').get().c,
  formulas: db.prepare('SELECT COUNT(*) AS c FROM formulas').get().c,
  questions: db.prepare('SELECT COUNT(*) AS c FROM questions').get().c,
  mock_tests: db.prepare('SELECT COUNT(*) AS c FROM mock_tests').get().c,
  subject_packages: db.prepare('SELECT COUNT(*) AS c FROM subject_packages').get().c,
  user_packages: db.prepare('SELECT COUNT(*) AS c FROM user_packages').get().c
};

console.log('learning table counts:', counts);

const branches = db
  .prepare(
    `SELECT b.code, b.id, e.slug
       FROM exam_branches b JOIN exams e ON e.id = b.exam_id
      WHERE e.slug = 'gate'`
  )
  .all();
console.log('gate branches:', branches);

const probe = db
  .prepare('SELECT * FROM subjects WHERE branch_id = ? AND slug = ?')
  .get(branches[0].id, 'engineering-mathematics');
console.log('probe subject engineering-mathematics:', probe ? probe.id : null);

const topic = probe
  ? db.prepare('SELECT * FROM topics WHERE subject_id = ? AND slug = ?').get(probe.id, 'linear-algebra')
  : null;
console.log('probe topic linear-algebra:', topic ? topic.id : null);

const perBranch = db
  .prepare(
    `SELECT s.branch_id, COUNT(*) AS questions
       FROM questions q JOIN subjects s ON s.id = q.subject_id
      GROUP BY s.branch_id`
  )
  .all();
console.log('questions per branch:', perBranch);
