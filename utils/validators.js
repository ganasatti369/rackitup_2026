'use strict';
const { body, validationResult } = require('express-validator');
const { isValidIsoDate, todayIso, addDays, daysBetween } = require('./dates');

const LANGUAGES = ['en', 'hi', 'ta', 'te'];
const EDUCATION_CATEGORIES = ['Engineering', 'Undergraduate', 'Postgraduate'];
const LEVELS = ['beginner', 'intermediate', 'advanced'];

const registerRules = [
  body('fullName')
    .trim()
    .isLength({ min: 3, max: 60 })
    .withMessage('Enter your full name (3-60 characters).')
    .matches(/^[A-Za-z][A-Za-z .'-]*$/)
    .withMessage('Name may contain letters, spaces, dots, hyphens and apostrophes only.'),
  body('email')
    .trim()
    .toLowerCase()
    .isLength({ max: 120 })
    .withMessage('Email is too long.')
    .isEmail({ allow_utf8_local_part: true, require_tld: true })
    .withMessage('Enter a valid email address.'),
  body('mobile')
    .customSanitizer((value) => String(value || '').replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, ''))
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Enter a valid 10-digit mobile number.'),
  body('password')
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8-72 characters.')
    .matches(/[A-Za-z]/)
    .withMessage('Password must include at least one letter.')
    .matches(/\d/)
    .withMessage('Password must include at least one number.'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) throw new Error('Passwords do not match.');
    return true;
  })
];

/**
 * Login must accept the address exactly as the student typed it, minus surrounding
 * whitespace. There is deliberately no .normalizeEmail() here: it rewrites Gmail
 * dots and some valid local parts, which would reject accounts that registered with
 * a dotted address. Case is handled by the case-insensitive lookup in auth-service.
 */
const loginRules = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail({ allow_utf8_local_part: true, require_tld: true })
    .withMessage('Enter a valid email address'),
  body('password').notEmpty().withMessage('Enter your password.')
];

const step1Rules = [
  body('language').isIn(LANGUAGES).withMessage('Choose a language.'),
  body('educationCategory').isIn(EDUCATION_CATEGORIES).withMessage('Choose your education category.')
];

const step2Rules = [
  body('exams').custom((value) => {
    const list = Array.isArray(value) ? value : value ? [value] : [];
    if (list.length === 0) throw new Error('Select at least one examination category.');
    if (list.length > 9) throw new Error('Select no more than 9 examination categories.');
    return true;
  })
];

const step3Rules = [
  body('primaryExamId').isInt({ min: 1 }).withMessage('Choose the exam you want to prepare for first.')
];

const step4Rules = [
  body('currentLevel').isIn(LEVELS).withMessage('Choose your current level.'),
  body('dailyStudyHours')
    .isFloat({ min: 1, max: 12 })
    .withMessage('Daily study hours must be between 1 and 12.'),
  body('targetDate')
    .custom((value) => {
      if (!isValidIsoDate(value)) throw new Error('Choose a valid target date.');
      const gap = daysBetween(todayIso(), value);
      if (gap < 14) throw new Error('Choose a target date at least 2 weeks away.');
      if (gap > 1095) throw new Error('Choose a target date within the next 3 years.');
      return true;
    })
    .customSanitizer((value) => value)
];

function collectErrors(req) {
  const result = validationResult(req);
  if (result.isEmpty()) return {};
  return result.mapped();
}

/** Shared helper: the minimum viable target date for the date input. */
const minTargetDate = () => addDays(todayIso(), 14);

module.exports = {
  LANGUAGES,
  EDUCATION_CATEGORIES,
  LEVELS,
  registerRules,
  loginRules,
  step1Rules,
  step2Rules,
  step3Rules,
  step4Rules,
  collectErrors,
  minTargetDate
};
