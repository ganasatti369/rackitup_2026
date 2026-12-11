'use strict';

/**
 * The 9 examination categories. `sort_order` drives the order shown in onboarding step 2.
 */
module.exports = [
  {
    slug: 'gate',
    name: 'Graduate Aptitude Test in Engineering',
    shortName: 'GATE',
    description:
      'National-level engineering entrance for M.Tech/PhD admissions and PSU recruitment.',
    icon: 'bi-cpu',
    accent: '#4F46E5',
    sortOrder: 1
  },
  {
    slug: 'ese',
    name: 'Engineering Services Examination',
    shortName: 'ESE',
    description:
      'Recruits graduate engineers into Indian government departments such as CPWD, MES and Railways.',
    icon: 'bi-building-gear',
    accent: '#0EA5E9',
    sortOrder: 2
  },
  {
    slug: 'cat',
    name: 'Common Admission Test',
    shortName: 'CAT',
    description: 'Gateway to the IIMs and other top MBA programmes in India.',
    icon: 'bi-graph-up-arrow',
    accent: '#7C3AED',
    sortOrder: 3
  },
  {
    slug: 'upsc',
    name: 'Union Public Service Commission - Civil Services',
    shortName: 'UPSC',
    description: 'Selects IAS, IPS, IFS and other central government officers.',
    icon: 'bi-bank',
    accent: '#B45309',
    sortOrder: 4
  },
  {
    slug: 'ssc',
    name: 'Staff Selection Commission',
    shortName: 'SSC',
    description: 'Recruits graduates into Group B and C posts across central ministries.',
    icon: 'bi-people',
    accent: '#0D9488',
    sortOrder: 5
  },
  {
    slug: 'banking',
    name: 'Banking and Insurance',
    shortName: 'Banking',
    description: 'Probationary Officer and clerical recruitment for public sector banks.',
    icon: 'bi-piggy-bank',
    accent: '#1D4ED8',
    sortOrder: 6
  },
  {
    slug: 'railway',
    name: 'Railway Recruitment',
    shortName: 'Railway',
    description: 'Non-technical and technical posts across Indian Railways zones.',
    icon: 'bi-train-front',
    accent: '#BE123C',
    sortOrder: 7
  },
  {
    slug: 'state-psc',
    name: 'State Public Service Commission',
    shortName: 'State PSC',
    description: 'State civil services examinations conducted by individual PSCs.',
    icon: 'bi-geo-alt',
    accent: '#65A30D',
    sortOrder: 8
  },
  {
    slug: 'defence',
    name: 'Defence Services',
    shortName: 'Defence',
    description: 'Officer entry into the Army, Navy and Air Force through UPSC examinations.',
    icon: 'bi-shield-check',
    accent: '#334155',
    sortOrder: 9
  }
];
