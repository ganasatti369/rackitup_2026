'use strict';
const db = require('../db');
const categories = require('./exam-categories');
const exams = require('./exams');
const gateCurriculum = require('./curriculum-gate');
const otherCurriculum = require('./curriculum-other');
const { seedDemoUser, DEMO } = require('./demo-user');
const { seedLearning } = require('./learning-seed');
const { seedPhase3, ADMIN } = require('./phase3');
const { slugify } = require('../utils/slugify');

const force = process.argv.includes('--force');

const insertCategory = db.prepare(
  `INSERT INTO exam_categories (slug, name, short_name, description, icon, accent, sort_order)
   VALUES (?, ?, ?, ?, ?, ?, ?)`
);
const insertExam = db.prepare(
  `INSERT INTO exams
     (category_id, slug, name, short_name, description, eligibility, exam_pattern,
      syllabus_summary, exam_mode, conducting_body, exam_frequency, difficulty_level,
      official_url, data_status, demo_note)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'demo', ?)`
);
const insertBranch = db.prepare(
  `INSERT INTO exam_branches (exam_id, slug, code, name, description, data_status)
   VALUES (?, ?, ?, ?, ?, 'demo')`
);
const insertSubject = db.prepare(
  `INSERT INTO subjects (branch_id, name, slug, weightage_percent, order_index)
   VALUES (?, ?, ?, ?, ?)`
);
const insertTopic = db.prepare(
  `INSERT INTO topics (subject_id, name, slug, difficulty, est_hours, is_high_weightage, order_index)
   VALUES (?, ?, ?, ?, ?, ?, ?)`
);
const insertSubtopic = db.prepare(
  'INSERT INTO subtopics (topic_id, name, est_minutes, order_index) VALUES (?, ?, ?, ?)'
);

/** Scales a branch's weightages so they always sum to exactly 100. */
function normaliseWeightages(subjects) {
  const total = subjects.reduce((sum, subject) => sum + subject.weightage, 0) || 1;
  const scaled = subjects.map((subject) => Math.round((subject.weightage / total) * 1000) / 10);
  const drift = Math.round((100 - scaled.reduce((sum, value) => sum + value, 0)) * 10) / 10;
  if (scaled.length) {
    scaled[scaled.length - 1] = Math.round((scaled[scaled.length - 1] + drift) * 10) / 10;
  }
  return scaled;
}

function seedCurriculum(branchId, subjects) {
  if (!subjects || subjects.length === 0) return { subjects: 0, topics: 0, subtopics: 0 };

  const weights = normaliseWeightages(subjects);
  let topicCount = 0;
  let subtopicCount = 0;

  subjects.forEach((subject, subjectIndex) => {
    const subjectInfo = insertSubject.run(
      branchId,
      subject.name,
      slugify(subject.name),
      weights[subjectIndex],
      subjectIndex + 1
    );

    (subject.topics || []).forEach((topic, topicIndex) => {
      const [name, difficulty, hours, high, subtopics] = topic;
      const topicInfo = insertTopic.run(
        subjectInfo.lastInsertRowid,
        name,
        slugify(name),
        difficulty || 'medium',
        hours || 4,
        high ? 1 : 0,
        topicIndex + 1
      );
      topicCount += 1;

      const list = subtopics || [];
      const minutesPerSubtopic = Math.min(
        90,
        Math.max(20, Math.round(((hours || 4) * 60) / Math.max(1, list.length)))
      );

      list.forEach((subtopicName, subtopicIndex) => {
        insertSubtopic.run(
          topicInfo.lastInsertRowid,
          subtopicName,
          minutesPerSubtopic,
          subtopicIndex + 1
        );
        subtopicCount += 1;
      });
    });
  });

  return { subjects: subjects.length, topics: topicCount, subtopics: subtopicCount };
}

const seedContent = db.transaction(() => {
  const totals = { categories: 0, exams: 0, branches: 0, subjects: 0, topics: 0, subtopics: 0 };

  const categoryIds = new Map();
  for (const category of categories) {
    const info = insertCategory.run(
      category.slug,
      category.name,
      category.shortName,
      category.description,
      category.icon,
      category.accent,
      category.sortOrder
    );
    categoryIds.set(category.slug, Number(info.lastInsertRowid));
    totals.categories += 1;
  }

  for (const exam of exams) {
    const categoryId = categoryIds.get(exam.categorySlug);
    if (!categoryId) throw new Error(`Unknown category "${exam.categorySlug}" for exam ${exam.slug}`);

    const examInfo = insertExam.run(
      categoryId,
      exam.slug,
      exam.name,
      exam.shortName,
      exam.description,
      exam.eligibility,
      exam.examPattern,
      exam.syllabusSummary,
      exam.examMode,
      exam.conductingBody,
      exam.examFrequency,
      exam.difficultyLevel,
      exam.officialUrl || null,
      exam.demoNote
    );
    const examId = Number(examInfo.lastInsertRowid);
    totals.exams += 1;

    for (const branch of exam.branches) {
      const branchInfo = insertBranch.run(
        examId,
        branch.slug,
        branch.code,
        branch.name,
        branch.description
      );
      totals.branches += 1;

      // GATE branches are keyed by branch code; every other exam by exam slug.
      const curriculum =
        exam.slug === 'gate'
          ? gateCurriculum[branch.code]
          : otherCurriculum[exam.slug.toUpperCase()];

      const counts = seedCurriculum(Number(branchInfo.lastInsertRowid), curriculum);
      totals.subjects += counts.subjects;
      totals.topics += counts.topics;
      totals.subtopics += counts.subtopics;
    }
  }

  return totals;
});

function main() {
  const demoExists = db.prepare('SELECT 1 FROM users WHERE email = ?').get(DEMO.email);
  const adminExists = db.prepare('SELECT 1 FROM admin_users WHERE email = ?').get(ADMIN.email);
  if (!demoExists && !DEMO.password) {
    throw new Error('Set DEMO_INITIAL_PASSWORD before seeding the demo student.');
  }
  if (!adminExists && !ADMIN.password) {
    throw new Error('Set ADMIN_INITIAL_PASSWORD before seeding the default admin.');
  }

  const existing = db.prepare('SELECT COUNT(*) AS c FROM exam_categories').get().c;

  let totals = null;
  if (existing > 0 && !force) {
    console.log(
      `Content already seeded (${existing} categories). Skipping. Use "npm run seed -- --force" to rebuild.`
    );
  } else {
    if (existing > 0) {
      console.log('--force: clearing existing content (this also clears plans that reference it)...');
      db.exec('DELETE FROM exam_categories');
    }
    totals = seedContent();
    console.log('Content seeded:');
    console.log(`  categories: ${totals.categories}`);
    console.log(`  exams:      ${totals.exams}`);
    console.log(`  branches:   ${totals.branches}`);
    console.log(`  subjects:   ${totals.subjects}`);
    console.log(`  topics:     ${totals.topics}`);
    console.log(`  subtopics:  ${totals.subtopics}`);
  }

  const learning = seedLearning();
  const active = learning.branches.filter((branch) => branch.skipped !== true);
  if (active.length === 0) {
    console.log('Learning content already seeded for every branch. Skipping.');
  } else {
    console.log('Learning content seeded:');
    active.forEach((branch) => {
      console.log(
        `  ${branch.code}: ${branch.lessons} lessons, ${branch.notes} notes, ` +
          `${branch.formulas} formulas, ${branch.questions} questions, ` +
          `${branch.subjectsWithNotes} subject packages`
      );
      if (branch.skipped.length) {
        console.log(`    skipped (no matching topic): ${branch.skipped.join(', ')}`);
      }
    });
    console.log(`  mock tests: ${learning.tests.length}`);
  }

  const demo = seedDemoUser();
  console.log(
    `Demo user ready: ${DEMO.email} (plan ${demo.plan.id}, ${demo.marked} items marked complete)`
  );
  const phase3 = seedPhase3();
  console.log(
    `Phase 3 ready: ${phase3.products} store products; admin ${ADMIN.email}`
  );
}

main();
