'use strict';

/**
 * Single source of truth for the (temporary) brand name and palette.
 * Renaming the product is a one-line change here - no template edits.
 */
module.exports = {
  name: process.env.BRAND_NAME || 'ExamPath',
  tagline: 'We tell students what to study, where to study and what to do next.',
  shortDescription:
    'A personalised preparation platform for competitive exams - an ordered study plan, the next best action, and honest progress tracking.',
  demoNotice: 'Demo / To be announced',
  palette: {
    navy: '#0F172A',
    indigo: '#4F46E5',
    slate: '#F8FAFC'
  }
};
