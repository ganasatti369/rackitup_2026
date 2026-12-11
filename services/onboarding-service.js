'use strict';
const db = require('../db');

const getPrefsStmt = db.prepare('SELECT * FROM user_preferences WHERE user_id = ?');
const saveStep1Stmt = db.prepare(
  `UPDATE user_preferences
      SET language = ?, education_category = ?,
          onboarding_step = MAX(onboarding_step, 2),
          onboarding_status = 'in_progress',
          updated_at = datetime('now')
    WHERE user_id = ?`
);
const bumpStepStmt = db.prepare(
  `UPDATE user_preferences
      SET onboarding_step = MAX(onboarding_step, ?),
          onboarding_status = 'in_progress',
          updated_at = datetime('now')
    WHERE user_id = ?`
);
const savePlanInputsStmt = db.prepare(
  `UPDATE user_preferences
      SET current_level = ?, daily_study_hours = ?, target_date = ?,
          onboarding_step = MAX(onboarding_step, 5),
          onboarding_status = 'in_progress',
          updated_at = datetime('now')
    WHERE user_id = ?`
);
const completeStmt = db.prepare(
  `UPDATE user_preferences
      SET onboarding_step = 5, onboarding_status = 'completed', updated_at = datetime('now')
    WHERE user_id = ?`
);

const clearSelections = db.prepare('DELETE FROM user_selected_exams WHERE user_id = ?');
const insertSelection = db.prepare(
  'INSERT INTO user_selected_exams (user_id, exam_id, branch_id, is_primary) VALUES (?, ?, ?, ?)'
);
const clearPrimary = db.prepare('UPDATE user_selected_exams SET is_primary = 0 WHERE user_id = ?');
const setPrimaryStmt = db.prepare(
  'UPDATE user_selected_exams SET is_primary = 1 WHERE user_id = ? AND exam_id = ?'
);

function getPrefs(userId) {
  return getPrefsStmt.get(userId) || null;
}

function saveStep1(userId, { language, educationCategory }) {
  saveStep1Stmt.run(language, educationCategory, userId);
}

const saveSelections = db.transaction((userId, selections) => {
  clearSelections.run(userId);
  selections.forEach((selection, index) => {
    insertSelection.run(userId, selection.examId, selection.branchId || null, index === 0 ? 1 : 0);
  });
});

const setPrimary = db.transaction((userId, examId) => {
  clearPrimary.run(userId);
  setPrimaryStmt.run(userId, examId);
});

function savePlanInputs(userId, { level, dailyHours, targetDate }) {
  savePlanInputsStmt.run(level, dailyHours, targetDate, userId);
}

function completeOnboarding(userId) {
  completeStmt.run(userId);
}

function bumpStep(userId, step) {
  bumpStepStmt.run(step, userId);
}

module.exports = {
  getPrefs,
  saveStep1,
  saveSelections,
  setPrimary,
  savePlanInputs,
  completeOnboarding,
  bumpStep
};
