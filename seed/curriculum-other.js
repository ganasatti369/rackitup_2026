'use strict';

/**
 * Syllabi for the eight non-GATE categories. These all use a single 'GEN' branch
 * so plan generation has one uniform input shape across every exam.
 *
 * Topic tuple: [name, difficulty, estHours, isHighWeightage, [subtopics]]
 */
module.exports = {
  CAT: [
    {
      name: 'Verbal Ability and Reading Comprehension',
      weightage: 34,
      topics: [
        ['Reading Comprehension', 'medium', 10, 1, ['Inference questions', 'Tone and purpose', 'Vocabulary in context']],
        ['Para Jumbles and Odd Sentence Out', 'medium', 5, 1, ['Paragraph coherence', 'Connector logic']],
        ['Summary and Para Completion', 'medium', 4, 0, ['Main idea extraction', 'Elimination technique']]
      ]
    },
    {
      name: 'Data Interpretation and Logical Reasoning',
      weightage: 32,
      topics: [
        ['Tables and Caselets', 'medium', 6, 1, ['Percentage change', 'Ratio based caselets']],
        ['Charts and Graphs', 'medium', 6, 1, ['Bar, line and pie charts', 'Combination charts']],
        ['Seating Arrangement and Puzzles', 'hard', 8, 1, ['Linear and circular arrangements', 'Matrix puzzles']],
        ['Logical Reasoning Sets', 'hard', 6, 1, ['Blood relations', 'Games and tournaments', 'Binary logic']]
      ]
    },
    {
      name: 'Quantitative Ability',
      weightage: 34,
      topics: [
        ['Arithmetic', 'medium', 10, 1, ['Percentages, profit and loss', 'Time, speed and distance', 'Time and work', 'Ratio and proportion']],
        ['Algebra', 'medium', 7, 1, ['Linear and quadratic equations', 'Inequalities', 'Functions and progressions']],
        ['Geometry and Mensuration', 'medium', 7, 1, ['Triangles and circles', 'Coordinate geometry', 'Mensuration']],
        ['Number System', 'easy', 4, 0, ['Divisibility and remainders', 'LCM and HCF']]
      ]
    }
  ],

  'UPSC-CSE': [
    {
      name: 'History',
      weightage: 15,
      topics: [
        ['Ancient and Medieval India', 'medium', 6, 0, ['Indus Valley Civilisation', 'Mauryas and Guptas', 'Delhi Sultanate and Mughals']],
        ['Modern India', 'medium', 8, 1, ['British expansion', 'Freedom struggle', 'Post-independence consolidation']],
        ['Art and Culture', 'easy', 4, 0, ['Temple architecture', 'Dance and music traditions']]
      ]
    },
    {
      name: 'Polity and Governance',
      weightage: 15,
      topics: [
        ['Constitutional Framework', 'medium', 7, 1, ['Fundamental rights and duties', 'Directive principles', 'Amendments']],
        ['Union and State Government', 'medium', 6, 1, ['Parliament and legislature', 'Executive and judiciary', 'Federalism']],
        ['Local Governance and Bodies', 'easy', 4, 0, ['Panchayati Raj', 'Constitutional bodies']]
      ]
    },
    {
      name: 'Geography',
      weightage: 12,
      topics: [
        ['Physical Geography', 'medium', 6, 1, ['Geomorphology', 'Climatology', 'Oceanography']],
        ['Indian Geography', 'medium', 5, 1, ['Monsoon and rivers', 'Soils and vegetation', 'Resources']],
        ['World Geography and Mapping', 'easy', 4, 0, ['Continents and oceans', 'Map based questions']]
      ]
    },
    {
      name: 'Economy',
      weightage: 12,
      topics: [
        ['Economic Fundamentals', 'medium', 6, 1, ['National income', 'Inflation', 'Fiscal policy']],
        ['Banking and Financial Sector', 'medium', 5, 1, ['RBI and monetary policy', 'Financial inclusion']],
        ['External Sector and Trade', 'medium', 4, 0, ['Balance of payments', 'Trade agreements']]
      ]
    },
    {
      name: 'Environment and Ecology',
      weightage: 10,
      topics: [
        ['Ecology and Biodiversity', 'medium', 5, 1, ['Ecosystems', 'Species and conservation', 'Protected areas']],
        ['Climate Change and Pollution', 'medium', 5, 1, ['Global conventions', 'Pollution control', 'Renewable energy']]
      ]
    },
    {
      name: 'Science and Technology',
      weightage: 8,
      topics: [
        ['Space and Defence Technology', 'medium', 4, 1, ['ISRO missions', 'Missiles and platforms']],
        ['Biotechnology and Health', 'medium', 4, 0, ['Vaccines', 'Genetic engineering']],
        ['IT and Emerging Tech', 'easy', 3, 0, ['AI and blockchain', 'Digital governance']]
      ]
    },
    {
      name: 'Ethics and Integrity',
      weightage: 8,
      topics: [
        ['Ethical Concepts', 'medium', 4, 1, ['Values and attitudes', 'Emotional intelligence']],
        ['Case Studies and Application', 'medium', 4, 1, ['Administrative dilemmas', 'Probity in governance']]
      ]
    },
    {
      name: 'Current Affairs',
      weightage: 20,
      topics: [
        ['National Affairs', 'medium', 6, 1, ['Schemes and policies', 'Bills and judgements']],
        ['International Relations', 'medium', 5, 1, ['Neighbourhood policy', 'Global groupings']],
        ['Reports and Indices', 'easy', 4, 0, ['Economic surveys', 'Global indices']]
      ]
    }
  ],

  'SSC-CGL': [
    {
      name: 'General Intelligence and Reasoning',
      weightage: 25,
      topics: [
        ['Verbal Reasoning', 'easy', 5, 1, ['Analogy and classification', 'Series completion', 'Coding-decoding']],
        ['Logical Reasoning', 'medium', 5, 1, ['Syllogism', 'Statement and conclusion', 'Blood relations']],
        ['Non-verbal Reasoning', 'easy', 4, 0, ['Figure series', 'Mirror and water images', 'Paper folding']],
        ['Spatial and Numerical Reasoning', 'easy', 4, 1, ['Direction sense', 'Matrix and arithmetic reasoning']]
      ]
    },
    {
      name: 'General Awareness',
      weightage: 25,
      topics: [
        ['History and Polity', 'medium', 5, 1, ['Indian history', 'Constitution', 'Government schemes']],
        ['Geography and Environment', 'easy', 4, 1, ['World and Indian geography', 'Environmental issues']],
        ['Science and Static GK', 'easy', 5, 1, ['Physics and chemistry basics', 'Biology', 'Books, awards and sports']],
        ['Current Affairs', 'medium', 4, 1, ['Recent events', 'Appointments and summits']]
      ]
    },
    {
      name: 'Quantitative Aptitude',
      weightage: 25,
      topics: [
        ['Arithmetic', 'medium', 8, 1, ['Percentages and profit-loss', 'Time, speed and distance', 'Time and work', 'Interest and averages']],
        ['Algebra and Number System', 'medium', 5, 1, ['Basic identities', 'Divisibility', 'Simplification']],
        ['Geometry and Mensuration', 'medium', 6, 1, ['Triangles and circles', 'Area and volume']],
        ['Trigonometry and Data Interpretation', 'medium', 5, 0, ['Heights and distances', 'Table and chart DI']]
      ]
    },
    {
      name: 'English Comprehension',
      weightage: 25,
      topics: [
        ['Grammar', 'easy', 5, 1, ['Error spotting', 'Sentence improvement', 'Fill in the blanks']],
        ['Vocabulary', 'easy', 5, 1, ['Synonyms and antonyms', 'Idioms and phrases', 'One word substitution']],
        ['Comprehension and Writing', 'medium', 5, 1, ['Reading comprehension', 'Cloze test', 'Para jumbles']]
      ]
    }
  ],

  'IBPS-PO': [
    {
      name: 'Reasoning Ability',
      weightage: 25,
      topics: [
        ['Puzzles and Seating Arrangement', 'hard', 8, 1, ['Floor and box puzzles', 'Circular and linear seating']],
        ['Syllogism and Inequality', 'medium', 5, 1, ['Coded syllogism', 'Coded inequality']],
        ['Coding, Series and Analogy', 'easy', 5, 1, ['Alphanumeric series', 'Coding-decoding', 'Order and ranking']],
        ['Input-Output and Data Sufficiency', 'hard', 5, 0, ['Machine input-output', 'Data sufficiency']]
      ]
    },
    {
      name: 'Quantitative Aptitude',
      weightage: 25,
      topics: [
        ['Simplification and Approximation', 'easy', 4, 1, ['BODMAS', 'Square and cube roots']],
        ['Data Interpretation', 'medium', 7, 1, ['Table and bar DI', 'Caselet DI', 'Missing DI']],
        ['Arithmetic Word Problems', 'medium', 8, 1, ['Profit and loss', 'Time and work', 'Partnership', 'Mixtures']],
        ['Number Series and Quadratic Equations', 'medium', 5, 1, ['Wrong number series', 'Quadratic comparison']]
      ]
    },
    {
      name: 'English Language',
      weightage: 25,
      topics: [
        ['Reading Comprehension', 'medium', 6, 1, ['Inference and tone', 'Vocabulary in context']],
        ['Grammar and Error Spotting', 'easy', 6, 1, ['Subject-verb agreement', 'Tenses and articles', 'Sentence correction']],
        ['Vocabulary and Structure', 'easy', 5, 1, ['Cloze test', 'Para jumbles', 'Idioms']]
      ]
    },
    {
      name: 'General and Banking Awareness',
      weightage: 15,
      topics: [
        ['Banking Awareness', 'medium', 5, 1, ['RBI and its functions', 'Banking terminology', 'Types of accounts']],
        ['Financial Awareness', 'medium', 4, 1, ['Budgets and schemes', 'Insurance basics', 'Capital markets']],
        ['Current Affairs', 'medium', 4, 1, ['Appointments', 'Awards and summits', 'Sports']]
      ]
    },
    {
      name: 'Computer Aptitude',
      weightage: 10,
      topics: [
        ['Computer Fundamentals', 'easy', 4, 1, ['Hardware and software', 'Memory and storage']],
        ['Networking and Security', 'easy', 3, 0, ['Internet basics', 'Cyber security']],
        ['Office Applications', 'easy', 3, 0, ['MS Word and Excel', 'Shortcut keys']]
      ]
    }
  ],

  'RRB-NTPC': [
    {
      name: 'Mathematics',
      weightage: 30,
      topics: [
        ['Number System and Simplification', 'easy', 5, 1, ['LCM and HCF', 'Decimals and fractions']],
        ['Arithmetic', 'medium', 8, 1, ['Percentage', 'Profit and loss', 'Time and work', 'Ratio and proportion']],
        ['Mensuration and Geometry', 'medium', 6, 1, ['Area and volume', 'Basic geometry']],
        ['Algebra and Trigonometry', 'medium', 5, 0, ['Elementary algebra', 'Height and distance']]
      ]
    },
    {
      name: 'General Intelligence and Reasoning',
      weightage: 30,
      topics: [
        ['Analogies and Classification', 'easy', 5, 1, ['Word analogy', 'Number classification']],
        ['Series and Coding', 'easy', 5, 1, ['Alphanumeric series', 'Coding-decoding']],
        ['Logical Reasoning', 'medium', 5, 1, ['Syllogism', 'Venn diagram', 'Statement and argument']],
        ['Spatial Reasoning', 'easy', 4, 0, ['Mirror images', 'Figure completion']]
      ]
    },
    {
      name: 'General Awareness',
      weightage: 20,
      topics: [
        ['Current Affairs', 'medium', 5, 1, ['National and international events', 'Sports and awards']],
        ['Static GK', 'easy', 5, 1, ['Indian polity', 'Geography', 'Economy basics']]
      ]
    },
    {
      name: 'General Science',
      weightage: 20,
      topics: [
        ['Physics', 'easy', 4, 1, ['Motion and force', 'Light and sound', 'Electricity']],
        ['Chemistry', 'easy', 4, 1, ['Atoms and molecules', 'Acids and bases', 'Everyday chemistry']],
        ['Biology', 'easy', 4, 1, ['Human body systems', 'Plants and animals', 'Nutrition and diseases']]
      ]
    }
  ],

  ESE: [
    {
      name: 'General Studies and Engineering Aptitude',
      weightage: 20,
      topics: [
        ['Current Issues and Ethics', 'medium', 5, 1, ['Environmental issues', 'Engineering ethics', 'Sustainability']],
        ['Project Management', 'medium', 4, 1, ['CPM and PERT', 'Cost estimation', 'Contracts']],
        ['Engineering Materials and ICT', 'easy', 4, 0, ['Material properties', 'Information systems']],
        ['Standards and Quality', 'easy', 3, 0, ['BIS standards', 'Quality management']]
      ]
    },
    {
      name: 'Engineering Discipline Core',
      weightage: 60,
      topics: [
        ['Discipline Fundamentals', 'medium', 12, 1, ['Core concepts revision', 'Standard derivations']],
        ['Applied Design and Analysis', 'hard', 14, 1, ['Design problems', 'Failure analysis', 'System sizing']],
        ['Numerical and Conventional Problems', 'hard', 12, 1, ['Worked numericals', 'Answer presentation technique']],
        ['Discipline Specialisation Areas', 'medium', 10, 0, ['Advanced topics', 'Recent developments']]
      ]
    },
    {
      name: 'Engineering Mathematics',
      weightage: 20,
      topics: [
        ['Linear Algebra and Calculus', 'medium', 6, 1, ['Matrices', 'Differential calculus', 'Integration']],
        ['Differential Equations and Transforms', 'medium', 6, 1, ['Ordinary differential equations', 'Laplace transform']],
        ['Numerical Methods and Probability', 'medium', 5, 0, ['Numerical solutions', 'Probability basics']]
      ]
    }
  ],

  MPSC: [
    {
      name: 'History',
      weightage: 15,
      topics: [
        ['Ancient and Medieval India', 'medium', 5, 0, ['Civilisations', 'Dynasties']],
        ['Modern India and Maharashtra', 'medium', 6, 1, ['Freedom movement', 'Maratha history', 'Social reform']],
        ['World History', 'easy', 3, 0, ['Revolutions', 'World wars']]
      ]
    },
    {
      name: 'Geography',
      weightage: 12,
      topics: [
        ['Physical and Indian Geography', 'medium', 5, 1, ['Climate', 'Rivers and soils', 'Agriculture']],
        ['Maharashtra Geography', 'medium', 4, 1, ['Physiography', 'Districts and resources']]
      ]
    },
    {
      name: 'Polity and Governance',
      weightage: 15,
      topics: [
        ['Constitution and Union Government', 'medium', 6, 1, ['Fundamental rights', 'Parliament', 'Judiciary']],
        ['State and Local Government', 'medium', 5, 1, ['State legislature', 'Panchayati Raj', 'Constitutional bodies']]
      ]
    },
    {
      name: 'Economy',
      weightage: 12,
      topics: [
        ['Indian Economy', 'medium', 5, 1, ['Budget and taxation', 'Inflation', 'Planning']],
        ['Maharashtra Economy', 'medium', 4, 1, ['Industry', 'Agriculture', 'Infrastructure']]
      ]
    },
    {
      name: 'Science and Technology',
      weightage: 10,
      topics: [
        ['Basic Science', 'easy', 4, 1, ['Physics and chemistry', 'Biology and health']],
        ['Technology and Environment', 'easy', 4, 0, ['IT and space', 'Ecology and climate']]
      ]
    },
    {
      name: 'Maharashtra Specific Topics',
      weightage: 16,
      topics: [
        ['Maharashtra Culture and Society', 'medium', 5, 1, ['Festivals and arts', 'Social movements']],
        ['Schemes and Administration', 'medium', 5, 1, ['State schemes', 'Administrative structure']],
        ['Current Events', 'medium', 4, 1, ['State news', 'Awards and appointments']]
      ]
    },
    {
      name: 'Current Affairs',
      weightage: 20,
      topics: [
        ['National and International', 'medium', 6, 1, ['Policies', 'International relations']],
        ['Reports and Indices', 'easy', 4, 0, ['Economic survey', 'Global indices']]
      ]
    }
  ],

  NDA: [
    {
      name: 'Mathematics',
      weightage: 40,
      topics: [
        ['Algebra', 'medium', 8, 1, ['Sets and functions', 'Complex numbers', 'Quadratic equations', 'Permutations']],
        ['Trigonometry', 'medium', 7, 1, ['Identities', 'Inverse functions', 'Heights and distances']],
        ['Calculus', 'medium', 8, 1, ['Limits and continuity', 'Differentiation', 'Integration', 'Application of derivatives']],
        ['Geometry and Vectors', 'medium', 6, 1, ['Conic sections', '3D geometry', 'Vector algebra']],
        ['Statistics and Probability', 'easy', 5, 0, ['Measures of dispersion', 'Probability distributions']]
      ]
    },
    {
      name: 'English',
      weightage: 20,
      topics: [
        ['Grammar and Usage', 'easy', 5, 1, ['Tenses', 'Parts of speech', 'Sentence correction']],
        ['Vocabulary', 'easy', 4, 1, ['Synonyms and antonyms', 'Idioms', 'Spelling']],
        ['Comprehension and Composition', 'medium', 4, 1, ['Reading comprehension', 'Para ordering']]
      ]
    },
    {
      name: 'General Knowledge',
      weightage: 40,
      topics: [
        ['Physics', 'medium', 5, 1, ['Mechanics', 'Electricity and magnetism', 'Optics and waves']],
        ['Chemistry', 'easy', 4, 1, ['Physical and inorganic chemistry', 'Organic basics']],
        ['General Science and Biology', 'easy', 4, 0, ['Human body', 'Everyday science']],
        ['History, Geography and Polity', 'medium', 5, 1, ['Indian history', 'World geography', 'Constitution']],
        ['Current Events', 'medium', 4, 1, ['Defence news', 'National events']]
      ]
    }
  ],

  CDS: [
    {
      name: 'English',
      weightage: 33,
      topics: [
        ['Grammar and Error Spotting', 'easy', 5, 1, ['Sentence correction', 'Ordering of words']],
        ['Vocabulary', 'easy', 5, 1, ['Synonyms and antonyms', 'Idioms and phrases']],
        ['Comprehension and Cloze', 'medium', 5, 1, ['Reading comprehension', 'Cloze passages']]
      ]
    },
    {
      name: 'General Knowledge',
      weightage: 34,
      topics: [
        ['History and Polity', 'medium', 5, 1, ['Indian history', 'Constitution and governance']],
        ['Geography and Environment', 'medium', 4, 1, ['Physical geography', 'Environment and ecology']],
        ['Science and Defence', 'medium', 5, 1, ['Physics and chemistry', 'Defence and current affairs']]
      ]
    },
    {
      name: 'Elementary Mathematics',
      weightage: 33,
      topics: [
        ['Arithmetic', 'medium', 6, 1, ['Number system', 'Percentage and interest', 'Time and work']],
        ['Algebra and Geometry', 'medium', 6, 1, ['Equations', 'Triangles and circles', 'Mensuration']],
        ['Trigonometry and Statistics', 'medium', 4, 0, ['Identities', 'Mean, median and mode']]
      ]
    }
  ]
};
