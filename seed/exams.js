'use strict';

/**
 * Comparison-card content for every exam.
 *
 * IMPORTANT: dates, fees and vacancy counts are NOT stated as fact anywhere in this
 * file. Every row carries data_status = 'demo' and a demo_note naming the field that
 * must be verified against the official notification. The UI renders a
 * "Demo / To be announced" badge from these two columns.
 */
const DEMO_DATES =
  'Exam dates, application windows and fees: Demo / To be announced - based on the last published cycle.';

module.exports = [
  {
    categorySlug: 'gate',
    slug: 'gate',
    name: 'Graduate Aptitude Test in Engineering',
    shortName: 'GATE',
    description:
      'GATE is the national gateway for M.Tech/PhD admissions and PSU recruitment in engineering. It is scored out of 100 across 65 questions in a three-hour computer-based test, with a paper chosen by discipline.',
    eligibility:
      'Bachelor\u2019s degree in Engineering/Technology/Architecture, or a final-year student. Science and Mathematics graduates are eligible for select papers. No age limit.',
    examPattern:
      '65 questions / 100 marks / 3 hours. General Aptitude carries 15 marks, the remainder comes from the chosen paper. 1/3 negative marking on 1-mark MCQs and 2/3 on 2-mark MCQs; numerical answer type questions carry no negative marking.',
    syllabusSummary:
      'Undergraduate-level engineering for the chosen paper, plus Engineering Mathematics and General Aptitude. Branch-specific syllabi are seeded for ECE, CSE, EEE, ME and CE.',
    examMode: 'Computer Based Test',
    conductingBody: 'IITs and IISc on behalf of NCET',
    examFrequency: 'Once a year (February)',
    difficultyLevel: 'High',
    officialUrl: 'https://gate.iitk.ac.in/',
    demoNote: DEMO_DATES,
    branches: [
      {
        code: 'ECE',
        slug: 'ece',
        name: 'Electronics and Communication Engineering',
        description: 'Networks, analog and digital circuits, communications and electromagnetics.'
      },
      {
        code: 'CSE',
        slug: 'cse',
        name: 'Computer Science and Information Technology',
        description: 'Algorithms, operating systems, databases, networks and theory of computation.'
      },
      {
        code: 'EEE',
        slug: 'eee',
        name: 'Electrical Engineering',
        description: 'Electrical machines, power systems, control and power electronics.'
      },
      {
        code: 'ME',
        slug: 'me',
        name: 'Mechanical Engineering',
        description: 'Thermodynamics, fluid mechanics, manufacturing and machine design.'
      },
      {
        code: 'CE',
        slug: 'ce',
        name: 'Civil Engineering',
        description: 'Structural, geotechnical, water resources and transportation engineering.'
      }
    ]
  },
  {
    categorySlug: 'ese',
    slug: 'ese',
    name: 'Engineering Services Examination',
    shortName: 'ESE',
    description:
      'The Engineering Services Examination (ESE, formerly IES) recruits graduate engineers into Indian government departments through a three-stage process: objective papers, conventional written papers and a personality test.',
    eligibility:
      'Bachelor\u2019s degree in Civil, Mechanical, Electrical or Electronics & Telecommunication Engineering. Age 21-30 with category relaxations.',
    examPattern:
      'Stage I: objective papers worth 500 marks. Stage II: conventional written papers worth 600 marks. Stage III: personality test worth 200 marks.',
    syllabusSummary:
      'General Studies and Engineering Aptitude plus the chosen engineering discipline at degree level.',
    examMode: 'Offline (pen and paper)',
    conductingBody: 'Union Public Service Commission',
    examFrequency: 'Once a year',
    difficultyLevel: 'High',
    officialUrl: 'https://upsc.gov.in/',
    demoNote: DEMO_DATES,
    branches: [
      {
        code: 'GEN',
        slug: 'general',
        name: 'General',
        description: 'Common syllabus for all ESE engineering disciplines.'
      }
    ]
  },
  {
    categorySlug: 'cat',
    slug: 'cat',
    name: 'Common Admission Test',
    shortName: 'CAT',
    description:
      'CAT is the entrance examination for the IIMs and other leading Indian business schools. It tests quantitative ability, data interpretation, logical reasoning and verbal ability under strict time pressure.',
    eligibility:
      'Bachelor\u2019s degree with at least 50% aggregate marks (45% for reserved categories). Final-year students may apply provisionally.',
    examPattern:
      '68 questions / 204 marks / 2 hours. Three sections: VARC, DILR and Quantitative Ability. +3 for a correct answer, -1 for an incorrect MCQ.',
    syllabusSummary:
      'Verbal Ability and Reading Comprehension, Data Interpretation and Logical Reasoning, Quantitative Ability.',
    examMode: 'Computer Based Test',
    conductingBody: 'Indian Institutes of Management (rotating)',
    examFrequency: 'Once a year (November)',
    difficultyLevel: 'High',
    officialUrl: 'https://iimcat.ac.in/',
    demoNote: DEMO_DATES,
    branches: [
      {
        code: 'GEN',
        slug: 'general',
        name: 'General',
        description: 'Single common paper for all CAT candidates.'
      }
    ]
  },
  {
    categorySlug: 'upsc',
    slug: 'upsc-cse',
    name: 'UPSC Civil Services Examination',
    shortName: 'UPSC CSE',
    description:
      'The Civil Services Examination selects officers for the IAS, IPS, IFS and other central services through three stages: Preliminary, Mains and Interview. It is the widest-syllabus exam in the country.',
    eligibility:
      'Bachelor\u2019s degree in any discipline. Age 21-32 with category and attempt-count relaxations.',
    examPattern:
      'Prelims: two objective papers (General Studies 200 marks + CSAT 200 marks, CSAT is qualifying). Mains: nine descriptive papers totalling 1750 marks. Interview: 275 marks.',
    syllabusSummary:
      'History, Polity, Geography, Economy, Environment, Science and Technology, Ethics, Current Affairs, plus one optional subject for Mains.',
    examMode: 'Offline (pen and paper)',
    conductingBody: 'Union Public Service Commission',
    examFrequency: 'Once a year',
    difficultyLevel: 'Very High',
    officialUrl: 'https://upsc.gov.in/',
    demoNote: DEMO_DATES,
    branches: [
      {
        code: 'GEN',
        slug: 'general',
        name: 'General',
        description: 'Common syllabus for all candidates regardless of optional subject.'
      }
    ]
  },
  {
    categorySlug: 'ssc',
    slug: 'ssc-cgl',
    name: 'SSC Combined Graduate Level Examination',
    shortName: 'SSC CGL',
    description:
      'SSC CGL recruits graduates into Group B and C posts across central ministries and departments. It is one of the highest-volume graduate recruitment exams in India.',
    eligibility:
      'Bachelor\u2019s degree in any discipline. Age limits vary by post, typically 18-32 years with category relaxations.',
    examPattern:
      'Tier I: 100 questions / 200 marks / 60 minutes, computer based. Tier II: section-wise papers plus a typing test (DEST) for specific posts.',
    syllabusSummary:
      'General Intelligence and Reasoning, General Awareness, Quantitative Aptitude and English Comprehension.',
    examMode: 'Computer Based Test',
    conductingBody: 'Staff Selection Commission',
    examFrequency: 'Once a year',
    difficultyLevel: 'Moderate',
    officialUrl: 'https://ssc.gov.in/',
    demoNote: DEMO_DATES,
    branches: [
      {
        code: 'GEN',
        slug: 'general',
        name: 'General',
        description: 'Common syllabus across all CGL posts.'
      }
    ]
  },
  {
    categorySlug: 'banking',
    slug: 'ibps-po',
    name: 'IBPS Probationary Officer',
    shortName: 'IBPS PO',
    description:
      'IBPS conducts Probationary Officer recruitment for public sector banks through Prelims, Mains and an Interview. Speed and accuracy matter more here than depth.',
    eligibility:
      'Bachelor\u2019s degree in any discipline. Age 20-30 years with category relaxations.',
    examPattern:
      'Prelims: English Language, Quantitative Aptitude and Reasoning Ability, 100 marks in 60 minutes. Mains: adds General/Economy/Banking Awareness and a Descriptive English paper.',
    syllabusSummary:
      'Reasoning Ability, Quantitative Aptitude, English Language, General and Banking Awareness, Computer Aptitude.',
    examMode: 'Computer Based Test',
    conductingBody: 'Institute of Banking Personnel Selection',
    examFrequency: 'Once a year',
    difficultyLevel: 'Moderate',
    officialUrl: 'https://www.ibps.in/',
    demoNote: DEMO_DATES,
    branches: [
      {
        code: 'GEN',
        slug: 'general',
        name: 'General',
        description: 'Common syllabus for all participating banks.'
      }
    ]
  },
  {
    categorySlug: 'railway',
    slug: 'rrb-ntpc',
    name: 'RRB Non-Technical Popular Categories',
    shortName: 'RRB NTPC',
    description:
      'RRB NTPC recruits for non-technical posts such as Station Master, Goods Guard and Junior Clerk across Indian Railways zones. Recruitment is announced in large cycles.',
    eligibility:
      'Class 12 pass or graduate depending on the post applied for. Age 18-33 years with category relaxations.',
    examPattern:
      'CBT 1: 100 questions. CBT 2: 120 questions. Typing or skill tests apply for specific posts, followed by document verification.',
    syllabusSummary:
      'Mathematics, General Intelligence and Reasoning, General Awareness and General Science.',
    examMode: 'Computer Based Test',
    conductingBody: 'Railway Recruitment Boards',
    examFrequency: 'Periodic, announced per recruitment cycle',
    difficultyLevel: 'Moderate',
    officialUrl: 'https://indianrailways.gov.in/',
    demoNote: DEMO_DATES,
    branches: [
      {
        code: 'GEN',
        slug: 'general',
        name: 'General',
        description: 'Common syllabus across NTPC posts.'
      }
    ]
  },
  {
    categorySlug: 'state-psc',
    slug: 'mpsc',
    name: 'Maharashtra Public Service Commission',
    shortName: 'MPSC',
    description:
      'MPSC selects candidates for Maharashtra state civil services through Prelims, Mains and an Interview, with a syllabus that mirrors UPSC but adds a strong state-specific component.',
    eligibility:
      'Bachelor\u2019s degree in any discipline. Age 19-38 years with category relaxations.',
    examPattern:
      'Prelims: two objective papers (General Studies 200 marks + CSAT 200 marks). Mains: six descriptive papers, followed by an Interview.',
    syllabusSummary:
      'History, Geography, Polity, Economy, Science and Technology, Current Affairs with a Maharashtra-specific focus.',
    examMode: 'Offline (pen and paper)',
    conductingBody: 'Maharashtra Public Service Commission',
    examFrequency: 'Once a year',
    difficultyLevel: 'High',
    officialUrl: 'https://mpsc.gov.in/',
    demoNote: DEMO_DATES,
    branches: [
      {
        code: 'GEN',
        slug: 'general',
        name: 'General',
        description: 'Common syllabus for all state services posts.'
      }
    ]
  },
  {
    categorySlug: 'defence',
    slug: 'nda',
    name: 'National Defence Academy Examination',
    shortName: 'NDA',
    description:
      'The NDA examination is the entry route into the Army, Navy and Air Force after Class 12. It is conducted twice a year and is followed by a five-day SSB interview.',
    eligibility:
      'Class 12 pass (Physics, Chemistry and Mathematics for Air Force and Navy). Unmarried candidates aged 16.5-19.5 years.',
    examPattern:
      'Mathematics: 300 marks. General Ability Test: 600 marks. SSB interview: 900 marks.',
    syllabusSummary:
      'Mathematics at Class 12 level, English, and General Knowledge covering Physics, Chemistry, General Science, History and Geography.',
    examMode: 'Offline (pen and paper)',
    conductingBody: 'Union Public Service Commission',
    examFrequency: 'Twice a year',
    difficultyLevel: 'Moderate',
    officialUrl: 'https://upsc.gov.in/',
    demoNote: DEMO_DATES,
    branches: [
      {
        code: 'GEN',
        slug: 'general',
        name: 'General',
        description: 'Common written syllabus for all three services.'
      }
    ]
  },
  {
    categorySlug: 'defence',
    slug: 'cds',
    name: 'Combined Defence Services Examination',
    shortName: 'CDS',
    description:
      'CDS recruits graduates into the Indian Military Academy, Officers\u2019 Training Academy, Indian Naval Academy and Air Force Academy. Written test followed by SSB interview.',
    eligibility:
      'Bachelor\u2019s degree; specific degrees required for Navy and Air Force academies. Unmarried for most academies. Age 20-25 years depending on academy.',
    examPattern:
      'Objective papers in English, General Knowledge and Elementary Mathematics (300 marks total, varying by academy), followed by an SSB interview.',
    syllabusSummary:
      'English, General Knowledge and Elementary Mathematics at graduate level.',
    examMode: 'Offline (pen and paper)',
    conductingBody: 'Union Public Service Commission',
    examFrequency: 'Twice a year',
    difficultyLevel: 'Moderate',
    officialUrl: 'https://upsc.gov.in/',
    demoNote: DEMO_DATES,
    branches: [
      {
        code: 'GEN',
        slug: 'general',
        name: 'General',
        description: 'Common written syllabus across academies.'
      }
    ]
  }
];
