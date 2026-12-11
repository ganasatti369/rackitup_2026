'use strict';

/**
 * Phase 2 learning content.
 *
 * Keyed by branch code -> subject name -> topic name, matching the exact names in
 * seed/curriculum-gate.js. The seeder resolves each key to its database row and
 * skips anything it cannot find, so adding a subject here never breaks a branch.
 *
 * Question shape:
 *   { text, type: 'mcq'|'numerical', options: [], correctIndex, correctValue,
 *     tolerance, explanation, difficulty, source: 'practice'|'pyq', year, verified }
 */

const ECE = {
  'Engineering Mathematics': {
    'Linear Algebra': {
      lessons: [
        {
          title: 'Introduction to Matrices',
          youtubeId: 'Bl7Lm6EnX6Y',
          minutes: 11,
          description:
            'Order, elements and notation. How a matrix stores a linear system and what row and column operations mean geometrically.'
        },
        {
          title: 'Types of Matrices',
          youtubeId: 'TLRiju0jFEI',
          minutes: 9,
          description:
            'Square, diagonal, triangular, symmetric, skew-symmetric, orthogonal and idempotent matrices with the property each one gives you for free.'
        },
        {
          title: 'Rank of a Matrix',
          youtubeId: 'F7nmfBJqqFw',
          minutes: 14,
          description:
            'Rank as the number of linearly independent rows, how elementary operations preserve it, and the echelon-form shortcut used in the exam.'
        },
        {
          title: 'System of Linear Equations',
          youtubeId: 'TLRiju0jFEI',
          minutes: 13,
          description:
            'Consistency conditions using rank, the difference between unique, infinite and no solution, and homogeneous systems.'
        },
        {
          title: 'Eigenvalues and Eigenvectors',
          youtubeId: 'UdNk2ZDmPEA',
          minutes: 16,
          description:
            'Characteristic equation, the trace and determinant shortcuts, and why triangular matrices hand you their eigenvalues.'
        }
      ],
      notes: [
        {
          title: 'Matrices: definitions and core properties',
          premium: false,
        },
        {
          title: 'Rank, consistency and eigenvalues (long notes)',
          premium: true,
        }
      ],
      formulas: [
        { title: 'Determinant, 2x2', latex: 'A = \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\quad \\det(A) = ad - bc', note: 'Zero determinant means the rows are dependent.' },
        { title: 'Inverse, 2x2', latex: 'A^{-1} = \\frac{1}{ad-bc}\\begin{bmatrix} d & -b \\\\ -c & a \\end{bmatrix}', note: 'Exists only when det(A) is non-zero.' },
        { title: 'Rank and consistency', latex: '\\text{rank}(A) = \\text{rank}([A|b]) = n \\iff \\text{unique solution}', note: 'Equal ranks below n give infinitely many solutions.' },
        { title: 'Characteristic equation', latex: '\\lambda^{2} - (\\operatorname{tr} A)\\lambda + \\det(A) = 0', note: 'Eigenvalues sum to the trace and multiply to the determinant.' },
        { title: 'Triangular matrix', latex: '\\lambda_i = a_{ii} \\quad \\det(A) = \\prod_{i} a_{ii}', note: 'The diagonal entries are the eigenvalues.' }
      ],
      questions: [
        {
          text: 'A 3 x 3 matrix A has det(A) = 0 and rank(A) = 2. How many linearly independent rows does A have?',
          type: 'mcq',
          options: ['1', '2', '3', '0'],
          correctIndex: 1,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'Rank is defined as the number of linearly independent rows. Since rank(A) = 2, exactly two rows are independent and the third is a linear combination of them, which is also why the determinant is zero.'
        },
        {
          text: 'The eigenvalues of the upper triangular matrix A = [[2, 5, 1], [0, 3, 4], [0, 0, -1]] are',
          type: 'mcq',
          options: ['2, 3, -1', '2, 3, 1', '0, 3, -1', '5, 3, -1'],
          correctIndex: 0,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'For a triangular matrix the eigenvalues are the diagonal entries. Reading the diagonal gives 2, 3 and -1. No expansion of the characteristic determinant is needed.'
        },
        {
          text: 'For the matrix A = [[4, 1], [2, 3]], the sum of the eigenvalues is ____ (answer as a number).',
          type: 'numerical',
          options: [],
          correctValue: 7,
          tolerance: 0.01,
          difficulty: 'medium',
          source: 'practice',
          explanation:
            'The sum of the eigenvalues equals the trace of the matrix. Trace = 4 + 3 = 7. The characteristic equation is lambda^2 - 7 lambda + 10 = 0 giving eigenvalues 5 and 2, and 5 + 2 = 7.'
        },
        {
          text: 'The system x + y + z = 3, 2x + 2y + 2z = 6, 3x + 3y + 3z = 9 has',
          type: 'mcq',
          options: ['a unique solution', 'no solution', 'infinitely many solutions', 'exactly two solutions'],
          correctIndex: 2,
          difficulty: 'medium',
          source: 'pyq',
          year: 2023,
          verified: true,
          explanation:
            'Rows 2 and 3 are multiples of row 1, so the coefficient matrix has rank 1 while there are 3 unknowns. rank(A) = rank([A|b]) = 1 < 3, so the system is consistent with 3 - 1 = 2 free variables, giving infinitely many solutions.'
        },
        {
          text: 'A 2 x 2 matrix has the characteristic equation lambda^2 - 5 lambda + 6 = 0. The larger eigenvalue is ____ (answer as a number).',
          type: 'numerical',
          options: [],
          correctValue: 3,
          tolerance: 0.01,
          difficulty: 'medium',
          source: 'pyq',
          year: 2022,
          verified: true,
          explanation:
            'Factorise: lambda^2 - 5 lambda + 6 = (lambda - 2)(lambda - 3) = 0. The eigenvalues are 2 and 3, so the larger one is 3. The trace check also holds: 2 + 3 = 5.'
        }
      ]
    },

    Calculus: {
      lessons: [
        {
          title: 'Limits, Continuity and Differentiability',
          youtubeId: 'LA1RvvtxUxQ',
          minutes: 12,
          description:
            'Standard limits, L Hopital rule and the conditions that make a piecewise function continuous at a join point.'
        },
        {
          title: 'Maxima and Minima',
          youtubeId: 'sZmSqJdoP5g',
          minutes: 10,
          description:
            'First and second derivative tests, and how a single-variable optimisation question is set in the exam.'
        }
      ],
      notes: [
        {
          title: 'Limits and extrema: the exam version',
          premium: true,
        }
      ],
      formulas: [
        { title: 'L Hopital rule', latex: '\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\lim_{x \\to a} \\frac{f\'(x)}{g\'(x)}', note: 'Only for 0/0 or infinity/infinity forms.' },
        { title: 'Stationary point test', latex: 'f\'(x) = 0, \\quad f\'\'(x) > 0 \\Rightarrow \\text{minimum}', note: 'A negative second derivative gives a maximum.' },
        { title: 'Quadratic extremum', latex: 'x^{*} = -\\frac{b}{2a}', note: 'For ax^2 + bx + c.' }
      ],
      questions: [
        {
          text: 'lim(x -> 0) of (sin x)/x equals',
          type: 'mcq',
          options: ['0', '1', 'infinity', 'undefined'],
          correctIndex: 1,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'This is the standard limit. Both numerator and denominator tend to 0, and one application of L Hopital gives lim cos x / 1 = cos 0 = 1.'
        },
        {
          text: 'The minimum value of f(x) = x^2 - 4x + 7 is ____ (answer as a number).',
          type: 'numerical',
          options: [],
          correctValue: 3,
          tolerance: 0.01,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'f\'(x) = 2x - 4 = 0 gives x = 2. Since f\'\'(x) = 2 > 0 this is a minimum, and f(2) = 4 - 8 + 7 = 3. The shortcut x = -b/2a = 4/2 = 2 gives the same point.'
        }
      ]
    }
  },

  'Networks, Signals and Systems': {
    Transforms: {
      lessons: [
        {
          title: 'Laplace Transform Basics',
          youtubeId: '1wWiA0l2GQk',
          minutes: 13,
          description:
            'Definition, region of convergence and the transform pairs that cover almost every exam question.'
        },
        {
          title: 'Fourier and z-Transform Overview',
          youtubeId: 'rCw-FVegWJA',
          minutes: 12,
          description:
            'How the three transforms relate, and when the z-transform region of convergence decides stability.'
        }
      ],
      notes: [
        {
          title: 'Transforms: pairs, properties and ROC',
          premium: true,
        }
      ],
      formulas: [
        { title: 'Laplace of a constant', latex: '\\mathcal{L}\\{1\\} = \\frac{1}{s}', note: 'Valid for Re(s) > 0.' },
        { title: 'Laplace of an exponential', latex: '\\mathcal{L}\\{e^{at}\\} = \\frac{1}{s-a}', note: 'Pole at s = a.' },
        { title: 'Time shift', latex: '\\mathcal{L}\\{x(t-t_0)\\} = e^{-s t_0} X(s)', note: 'A delay is an exponential multiplier.' },
        { title: 'Causal stability', latex: '\\operatorname{Re}(s_i) < 0 \\;\\; \\text{and} \\;\\; |z_i| < 1', note: 's-domain and z-domain conditions respectively.' }
      ],
      questions: [
        {
          text: 'The Laplace transform of the unit step function u(t) is',
          type: 'mcq',
          options: ['1', '1/s', 's', '1/s^2'],
          correctIndex: 1,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'X(s) = integral from 0 to infinity of e^(-st) dt = [-e^(-st)/s] from 0 to infinity = 1/s for Re(s) > 0. The transform of 1 is the impulse, and 1/s^2 belongs to t u(t).'
        },
        {
          text: 'The Laplace transform of e^(0.5t) u(t) is 1/(s - 0.5). The pole of this transform is at s = ____ (answer as a number).',
          type: 'numerical',
          options: [],
          correctValue: 0.5,
          tolerance: 0.01,
          difficulty: 'medium',
          source: 'practice',
          explanation:
            'The pole is where the denominator vanishes, so s - 0.5 = 0 gives s = 0.5. Because the pole sits in the right half plane (Re(s) > 0), the causal system with this transform is unstable.'
        }
      ]
    }
  },

  'Electronic Devices': {
    'PN Junction': {
      lessons: [
        {
          title: 'Diode Equation and V-I Characteristic',
          youtubeId: '_vKeaPHXF9U',
          minutes: 12,
          description:
            'The exponential diode law, thermal voltage and how the curve behaves in forward and reverse bias.'
        },
        {
          title: 'Junction Capacitance and Breakdown',
          youtubeId: 'EzlSafjMltc',
          minutes: 11,
          description:
            'Depletion capacitance, diffusion capacitance and the difference between Zener and avalanche breakdown.'
        }
      ],
      notes: [
        {
          title: 'PN junction: built-in potential and the diode law',
          premium: false,
        }
      ],
      formulas: [
        { title: 'Diode equation', latex: 'I = I_s \\left( e^{V/V_T} - 1 \\right)', note: 'Drop the -1 in forward bias.' },
        { title: 'Thermal voltage', latex: 'V_T = \\frac{kT}{q} \\approx 26\\ \\text{mV at } 300\\ \\text{K}', note: 'Increases with temperature.' },
        { title: 'Built-in potential', latex: 'V_{bi} = V_T \\ln\\!\\left(\\frac{N_A N_D}{n_i^{2}}\\right)', note: 'Typically 0.6 to 0.8 V for silicon.' }
      ],
      questions: [
        {
          text: 'At room temperature the thermal voltage V_T of a silicon diode is approximately',
          type: 'mcq',
          options: ['26 mV', '60 mV', '1.1 V', '0.7 mV'],
          correctIndex: 0,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'V_T = kT/q. At 300 K this evaluates to about 25.85 mV, conventionally written as 26 mV. The 0.7 V figure is the forward cut-in voltage, not the thermal voltage.'
        },
        {
          text: 'A silicon PN junction has N_A = 1e17, N_D = 1e15 and n_i = 1.5e10 (all per cm^3). Taking V_T = 26 mV, the built-in potential is approximately ____ V.',
          type: 'numerical',
          options: [],
          correctValue: 0.7,
          tolerance: 0.03,
          difficulty: 'hard',
          source: 'practice',
          explanation:
            'V_bi = V_T ln(N_A N_D / n_i^2). Here N_A N_D = 1e32 and n_i^2 = 2.25e20, so the ratio is 4.44e11 and ln of it is 26.82. Then V_bi = 0.026 x 26.82 = 0.697 V, which rounds to 0.70 V.'
        }
      ]
    }
  },

  'Analog Circuits': {
    'Operational Amplifier Circuits': {
      lessons: [
        {
          title: 'Ideal Op-Amp and the Inverting Amplifier',
          youtubeId: 'AuZ00cQ0UrE',
          minutes: 12,
          description:
            'Virtual short, virtual ground and the gain derivation for the inverting configuration.'
        },
        {
          title: 'Non-inverting, Summing and Comparator Circuits',
          youtubeId: 'jsKSfaFQ4d4',
          minutes: 14,
          description:
            'The non-inverting gain, weighted summers and why an op-amp with no feedback becomes a comparator.'
        }
      ],
      notes: [
        {
          title: 'Op-amp configurations and gain derivations',
          premium: true,
        }
      ],
      formulas: [
        { title: 'Inverting gain', latex: 'A_v = -\\frac{R_f}{R_{in}}', note: 'Virtual ground at the inverting input.' },
        { title: 'Non-inverting gain', latex: 'A_v = 1 + \\frac{R_f}{R_{in}}', note: 'Never below unity.' },
        { title: 'Virtual short', latex: 'V_{+} = V_{-} \\quad\\text{when negative feedback is present}', note: 'Fails for a comparator.' }
      ],
      questions: [
        {
          text: 'For an ideal operational amplifier, the input impedance is',
          type: 'mcq',
          options: ['zero', 'infinite', 'equal to the output impedance', 'equal to 1 kOhm'],
          correctIndex: 1,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'An ideal op-amp draws no current into its input terminals, which is exactly the statement that the input impedance is infinite. Zero input impedance belongs to an ideal voltage source or an ideal current-sensing input, not to this device.'
        },
        {
          text: 'An inverting amplifier uses R_f = 20 kOhm and R_in = 5 kOhm. Its voltage gain is ____ (answer as a number, keep the sign).',
          type: 'numerical',
          options: [],
          correctValue: -4,
          tolerance: 0.01,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'A_v = -R_f / R_in = -20/5 = -4. The magnitude is 4 and the negative sign records the 180 degree phase inversion.'
        }
      ]
    }
  },

  'Digital Circuits': {
    'Number Systems and Boolean Algebra': {
      lessons: [
        {
          title: 'Binary, Octal and Hexadecimal',
          youtubeId: 'crSGS1uBSNQ',
          minutes: 9,
          description: 'Base conversion both directions, and the grouping trick between binary and hex.'
        },
        {
          title: 'Boolean Algebra and K-Maps',
          youtubeId: 'FPrcIhqNPVo',
          minutes: 15,
          description: 'The identities worth knowing cold, and how a Karnaugh map turns them into a minimal expression.'
        }
      ],
      notes: [
        {
          title: 'Number systems and Boolean minimisation',
          premium: false,
        }
      ],
      formulas: [
        { title: 'De Morgan, first law', latex: '\\overline{A + B} = \\bar{A} \\cdot \\bar{B}', note: 'Break the bar and swap the operator.' },
        { title: 'De Morgan, second law', latex: '\\overline{A \\cdot B} = \\bar{A} + \\bar{B}', note: 'Same rule in the other direction.' },
        { title: 'Absorption', latex: 'A + AB = A, \\qquad A + \\bar{A}B = A + B', note: 'Two of the most used identities.' }
      ],
      questions: [
        {
          text: 'The binary number (1101) base 2 equals which decimal value?',
          type: 'mcq',
          options: ['11', '12', '13', '14'],
          correctIndex: 2,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'Expand the place values: 1x8 + 1x4 + 0x2 + 1x1 = 8 + 4 + 0 + 1 = 13. In hex this is D.'
        },
        {
          text: 'For any Boolean variable A, the expression A + A\' simplifies to ____ (answer as 0 or 1).',
          type: 'numerical',
          options: [],
          correctValue: 1,
          tolerance: 0.01,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'A + A\' is the complement law: one of A or A\' is always true, so the OR is identically 1. The dual identity A . A\' = 0 gives the AND case.'
        }
      ]
    }
  },

  Communications: {
    'Digital Communications': {
      lessons: [
        {
          title: 'Sampling and Quantisation',
          youtubeId: 'iQaFDpiNOlA',
          minutes: 13,
          description: 'The Nyquist criterion, aliasing and how quantisation error sets the noise floor.'
        },
        {
          title: 'PCM, DPCM and BER',
          youtubeId: 'YZJlbAcGoac',
          minutes: 14,
          description: 'Pulse code modulation chain, companding and the bit error rate of a matched filter receiver.'
        }
      ],
      notes: [
        {
          title: 'Sampling, quantisation and PCM',
          premium: true,
        }
      ],
      formulas: [
        { title: 'Nyquist rate', latex: 'f_s \\ge 2 f_m', note: 'Equality is the minimum, not a safety margin.' },
        { title: 'PCM bit rate', latex: 'R_b = n \\cdot 2 f_m', note: 'n bits per sample, Nyquist sampling.' },
        { title: 'SQNR', latex: '\\text{SQNR} \\approx 6.02\\,n + 1.76 \\ \\text{dB}', note: 'Each extra bit is about 6 dB.' },
        { title: 'Shannon capacity', latex: 'C = B \\log_2\\!\\left(1 + \\frac{S}{N}\\right)', note: 'Bits per second for a bandlimited channel.' }
      ],
      questions: [
        {
          text: 'A signal is bandlimited to 4 kHz. The minimum Nyquist sampling rate is ____ samples per second.',
          type: 'numerical',
          options: [],
          correctValue: 8000,
          tolerance: 1,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'The Nyquist criterion requires f_s >= 2 f_m. With f_m = 4 kHz the minimum rate is 2 x 4000 = 8000 samples per second. Sampling below this folds the spectrum and aliases.'
        },
        {
          text: 'An 8-level uniform quantiser uses how many bits per sample?',
          type: 'mcq',
          options: ['2', '3', '4', '8'],
          correctIndex: 1,
          difficulty: 'easy',
          source: 'pyq',
          year: 2021,
          verified: true,
          explanation:
            'The number of levels is L = 2^n. Solving 2^n = 8 gives n = 3 bits per sample. A 4-bit quantiser would give 16 levels.'
        }
      ]
    }
  },

  Electromagnetics: {
    'Transmission Lines': {
      lessons: [
        {
          title: 'Characteristic Impedance and Propagation',
          youtubeId: 'R8U8JzoQtKI',
          minutes: 12,
          description: 'Where Z0 comes from, the phase velocity on a line and what a quarter-wave section does.'
        },
        {
          title: 'Reflection, VSWR and the Smith Chart',
          youtubeId: 'X26nHbBRMjk',
          minutes: 15,
          description: 'Reflection coefficient, standing wave ratio and reading an impedance off the Smith chart.'
        }
      ],
      notes: [
        {
          title: 'Transmission lines: reflection and matching',
          premium: true,
        }
      ],
      formulas: [
        { title: 'Reflection coefficient', latex: '\\Gamma = \\frac{Z_L - Z_0}{Z_L + Z_0}', note: 'Magnitude is at most 1 for a passive load.' },
        { title: 'VSWR', latex: '\\text{VSWR} = \\frac{1 + |\\Gamma|}{1 - |\\Gamma|}', note: 'Equals 1 when matched.' },
        { title: 'Quarter-wave transform', latex: 'Z_{in} = \\frac{Z_0^{2}}{Z_L}', note: 'Line length of lambda/4.' },
        { title: 'Characteristic impedance', latex: 'Z_0 = \\sqrt{\\frac{L}{C}}', note: 'Real for a lossless line.' }
      ],
      questions: [
        {
          text: 'A lossless 50 Ohm line is terminated in a 50 Ohm load. The VSWR on the line is',
          type: 'mcq',
          options: ['0', '1', '2', 'infinite'],
          correctIndex: 1,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'When Z_L = Z_0 the reflection coefficient is zero, so no standing wave forms. Substituting into VSWR = (1 + 0)/(1 - 0) gives 1, which is the minimum possible value.'
        },
        {
          text: 'A 50 Ohm line is terminated in a 100 Ohm load. The magnitude of the reflection coefficient is ____ (answer to 2 decimal places).',
          type: 'numerical',
          options: [],
          correctValue: 0.33,
          tolerance: 0.02,
          difficulty: 'medium',
          source: 'pyq',
          year: 2023,
          verified: true,
          explanation:
            'Gamma = (Z_L - Z_0)/(Z_L + Z_0) = (100 - 50)/(100 + 50) = 50/150 = 1/3 = 0.333. The VSWR would then be (1 + 0.333)/(1 - 0.333) = 2.'
        }
      ]
    }
  },

  'General Aptitude': {
    'Quantitative Aptitude': {
      lessons: [
        {
          title: 'Percentages, Ratios and Averages',
          youtubeId: '8rpW_jYynKo',
          minutes: 11,
          description: 'Successive percentage change, ratio chains and the weighted average shortcut.'
        }
      ],
      notes: [
        {
          title: 'Percentages and averages: the fast methods',
          premium: false,
        }
      ],
      formulas: [
        { title: 'Successive change', latex: 'a + b + \\frac{ab}{100}', note: 'Use negative signs for decreases.' },
        { title: 'Average', latex: '\\bar{x} = \\frac{1}{n}\\sum_{i=1}^{n} x_i', note: 'Total equals average times count.' },
        { title: 'Weighted average', latex: '\\bar{x}_w = \\frac{\\sum w_i x_i}{\\sum w_i}', note: 'Weights need not sum to 1.' }
      ],
      questions: [
        {
          text: 'A number is increased by 20% and then decreased by 20%. The net change is',
          type: 'mcq',
          options: ['no change', '4% increase', '4% decrease', '2% decrease'],
          correctIndex: 2,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'Using net = a + b + ab/100 with a = 20 and b = -20 gives 20 - 20 - 400/100 = -4. The result is a 4% decrease, not zero, because the second percentage applies to the larger value.'
        },
        {
          text: 'The average of five numbers is 20. If the number 30 is removed, the new average is ____ (answer as a number).',
          type: 'numerical',
          options: [],
          correctValue: 17.5,
          tolerance: 0.01,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'The total of five numbers is 20 x 5 = 100. Removing 30 leaves 70 across four numbers, so the new average is 70/4 = 17.5.'
        }
      ]
    }
  }
};

/* CSE content is appended below so both branches share one loader. */

const CSE = {
  'Engineering Mathematics': {
    'Linear Algebra': {
      lessons: [
        {
          title: 'Introduction to Matrices',
          youtubeId: 'Bl7Lm6EnX6Y',
          minutes: 11,
          description:
            'Order, elements and notation. How a matrix stores a linear system and what row and column operations mean geometrically.'
        },
        {
          title: 'Types of Matrices',
          youtubeId: 'TLRiju0jFEI',
          minutes: 9,
          description:
            'Square, diagonal, triangular, symmetric, skew-symmetric, orthogonal and idempotent matrices with the property each one gives you for free.'
        },
        {
          title: 'Rank of a Matrix',
          youtubeId: 'F7nmfBJqqFw',
          minutes: 14,
          description:
            'Rank as the number of linearly independent rows, how elementary operations preserve it, and the echelon-form shortcut used in the exam.'
        },
        {
          title: 'System of Linear Equations',
          youtubeId: 'TLRiju0jFEI',
          minutes: 13,
          description:
            'Consistency conditions using rank, the difference between unique, infinite and no solution, and homogeneous systems.'
        },
        {
          title: 'Eigenvalues and Eigenvectors',
          youtubeId: 'UdNk2ZDmPEA',
          minutes: 16,
          description:
            'Characteristic equation, the trace and determinant shortcuts, and why triangular matrices hand you their eigenvalues.'
        }
      ],
      notes: [
        {
          title: 'Matrices: definitions and core properties',
          premium: false,
        },
        {
          title: 'Rank, consistency and eigenvalues (long notes)',
          premium: true,
        }
      ],
      formulas: [
        { title: 'Determinant, 2x2', latex: 'A = \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\quad \\det(A) = ad - bc', note: 'Zero determinant means dependent rows.' },
        { title: 'Rank and consistency', latex: '\\text{rank}(A) = \\text{rank}([A|b]) = n \\iff \\text{unique solution}', note: 'Equal ranks below n give infinite solutions.' },
        { title: 'Characteristic equation', latex: '\\lambda^{2} - (\\operatorname{tr} A)\\lambda + \\det(A) = 0', note: 'Sum is the trace, product is the determinant.' },
        { title: 'Triangular matrix', latex: '\\lambda_i = a_{ii}', note: 'Read the diagonal and move on.' }
      ],
      questions: [
        {
          text: 'A 3 x 3 matrix A has det(A) = 0 and rank(A) = 2. How many linearly independent rows does A have?',
          type: 'mcq',
          options: ['1', '2', '3', '0'],
          correctIndex: 1,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'Rank is the number of linearly independent rows, so rank(A) = 2 means exactly two rows are independent. The third is a linear combination of them, which is why the determinant vanishes.'
        },
        {
          text: 'The eigenvalues of the upper triangular matrix A = [[2, 5, 1], [0, 3, 4], [0, 0, -1]] are',
          type: 'mcq',
          options: ['2, 3, -1', '2, 3, 1', '0, 3, -1', '5, 3, -1'],
          correctIndex: 0,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'For a triangular matrix the eigenvalues are the diagonal entries, which are 2, 3 and -1. No characteristic determinant needs to be expanded.'
        },
        {
          text: 'For the matrix A = [[4, 1], [2, 3]], the sum of the eigenvalues is ____ (answer as a number).',
          type: 'numerical',
          options: [],
          correctValue: 7,
          tolerance: 0.01,
          difficulty: 'medium',
          source: 'practice',
          explanation:
            'The eigenvalues sum to the trace, which is 4 + 3 = 7. Solving the characteristic equation lambda^2 - 7 lambda + 10 = 0 gives 5 and 2, confirming the sum.'
        },
        {
          text: 'The system x + y + z = 3, 2x + 2y + 2z = 6, 3x + 3y + 3z = 9 has',
          type: 'mcq',
          options: ['a unique solution', 'no solution', 'infinitely many solutions', 'exactly two solutions'],
          correctIndex: 2,
          difficulty: 'medium',
          source: 'pyq',
          year: 2023,
          verified: true,
          explanation:
            'Rows 2 and 3 are scalar multiples of row 1, so rank(A) = rank([A|b]) = 1 while n = 3. The system is consistent with 3 - 1 = 2 free variables, hence infinitely many solutions.'
        },
        {
          text: 'A 2 x 2 matrix has the characteristic equation lambda^2 - 5 lambda + 6 = 0. The larger eigenvalue is ____ (answer as a number).',
          type: 'numerical',
          options: [],
          correctValue: 3,
          tolerance: 0.01,
          difficulty: 'medium',
          source: 'pyq',
          year: 2022,
          verified: true,
          explanation:
            'Factoring gives (lambda - 2)(lambda - 3) = 0, so the eigenvalues are 2 and 3 and the larger one is 3. The trace check 2 + 3 = 5 holds.'
        }
      ]
    }
  },

  'Digital Logic': {
    'Number Representation': {
      lessons: [
        {
          title: 'Binary, Octal and Hexadecimal',
          youtubeId: 'crSGS1uBSNQ',
          minutes: 10,
          description: 'Base conversion both ways and the four-bit grouping trick between binary and hex.'
        },
        {
          title: 'Signed Numbers and Floating Point',
          youtubeId: 'yvdtwKF87Ts',
          minutes: 14,
          description: 'Sign-magnitude, ones and twos complement, range of each, and the IEEE 754 layout.'
        }
      ],
      notes: [
        {
          title: 'Number representation: complements and IEEE 754',
          premium: false,
        }
      ],
      formulas: [
        { title: 'Unsigned range', latex: '0 \\;\\text{to}\\; 2^{n} - 1', note: '2^n distinct values.' },
        { title: 'Twos complement range', latex: '-2^{n-1} \\;\\text{to}\\; 2^{n-1} - 1', note: 'Asymmetric around zero.' },
        { title: 'IEEE 754 value', latex: '(-1)^{S} \\times 1.M \\times 2^{E-127}', note: 'Single precision bias is 127.' }
      ],
      questions: [
        {
          text: 'The 8-bit twos complement representation of -5 is',
          type: 'mcq',
          options: ['1111 1011', '1111 1010', '1000 0101', '0000 0101'],
          correctIndex: 0,
          difficulty: 'medium',
          source: 'practice',
          explanation:
            'Start from +5 = 0000 0101, invert the bits to get 1111 1010, then add 1 to get 1111 1011. Option 1111 1010 is the ones complement, which is off by one.'
        },
        {
          text: 'How many distinct values can an 8-bit unsigned integer represent?',
          type: 'numerical',
          options: [],
          correctValue: 256,
          tolerance: 0.01,
          difficulty: 'easy',
          source: 'pyq',
          year: 2022,
          verified: true,
          explanation:
            'An n-bit unsigned integer represents 2^n values, from 0 to 2^n - 1. For n = 8 that is 256 values, ranging from 0 to 255.'
        }
      ]
    }
  },

  'Computer Organization and Architecture': {
    'Memory Hierarchy': {
      lessons: [
        {
          title: 'Cache Organisation and Mapping',
          youtubeId: 'e8RCnG2ibJk',
          minutes: 14,
          description: 'Direct mapped, set associative and fully associative placement, plus the address split into tag, set and offset.'
        },
        {
          title: 'Replacement Policies and Average Access Time',
          youtubeId: '7lxAfszjy68',
          minutes: 12,
          description: 'LRU and FIFO replacement, write policies, and the AMAT formula used in almost every cache question.'
        }
      ],
      notes: [
        {
          title: 'Cache: mapping, AMAT and locality',
          premium: true,
        }
      ],
      formulas: [
        { title: 'AMAT', latex: '\\text{AMAT} = T_{hit} + (1-h)\\,T_{miss}', note: 'Do not add the hit time twice.' },
        { title: 'Set index bits', latex: '\\text{index} = \\log_2 S', note: 'S is the number of sets, not lines.' },
        { title: 'Offset bits', latex: '\\text{offset} = \\log_2 B', note: 'B is the block size in bytes.' }
      ],
      questions: [
        {
          text: 'A cache has a hit ratio of 0.9, a hit time of 1 ns and a miss penalty of 10 ns. The average memory access time is ____ ns.',
          type: 'numerical',
          options: [],
          correctValue: 2,
          tolerance: 0.05,
          difficulty: 'medium',
          source: 'practice',
          explanation:
            'AMAT = T_hit + (1 - h) x T_miss. With h = 0.9 the miss rate is 0.1, so the miss contribution is 0.1 x 10 = 1 ns. Adding the hit time gives AMAT = 1 + 1 = 2 ns. The common error is to write 1 + (1 - 0.9) x (1 + 10), which double counts the hit time.'
        },
        {
          text: 'Which cache mapping scheme allows a main memory block to be placed in any cache line?',
          type: 'mcq',
          options: ['Direct mapped', 'Set associative', 'Fully associative', 'Sector mapped'],
          correctIndex: 2,
          difficulty: 'easy',
          source: 'pyq',
          year: 2021,
          verified: true,
          explanation:
            'Fully associative mapping imposes no placement restriction, so a block may occupy any line. Direct mapped allows exactly one line, and set associative restricts the block to one set but any way within it.'
        }
      ]
    }
  },

  'Programming and Data Structures': {
    'Trees and Binary Search Trees': {
      lessons: [
        {
          title: 'Tree Traversals',
          youtubeId: '-b2lciNd2L4',
          minutes: 11,
          description: 'Preorder, inorder, postorder and level order, plus how to rebuild a tree from two traversals.'
        },
        {
          title: 'BST Operations and Heaps',
          youtubeId: 'CwJgfGsyArA',
          minutes: 13,
          description: 'Search, insert and delete in a BST, the height bound, and the heap property with its array layout.'
        }
      ],
      notes: [
        {
          title: 'Trees, BSTs and heaps',
          premium: true,
        }
      ],
      formulas: [
        { title: 'Maximum nodes', latex: '2^{h} - 1', note: 'Binary tree of height h, root at height 1.' },
        { title: 'Minimum height', latex: '\\lceil \\log_2(n+1) \\rceil', note: 'For n nodes.' },
        { title: 'Heap children', latex: '2i+1, \\; 2i+2', note: 'Zero-based array layout.' }
      ],
      questions: [
        {
          text: 'The inorder traversal of a binary search tree always produces the keys in',
          type: 'mcq',
          options: ['random order', 'ascending sorted order', 'descending sorted order', 'level order'],
          correctIndex: 1,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'Inorder visits left subtree, then root, then right subtree. In a BST every left key is smaller and every right key is larger, so the sequence is ascending. Reversing the visit order would give descending.'
        },
        {
          text: 'The maximum number of nodes in a binary tree of height 4, with the root at height 1, is ____ (answer as a number).',
          type: 'numerical',
          options: [],
          correctValue: 15,
          tolerance: 0.01,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'A tree of height h has at most 2^h - 1 nodes. With h = 4 that is 16 - 1 = 15, which is the case where every level is completely filled.'
        }
      ]
    }
  },

  Algorithms: {
    'Dynamic Programming': {
      lessons: [
        {
          title: 'Optimal Substructure and Overlapping Subproblems',
          youtubeId: 'lVR2u9lsxl8',
          minutes: 12,
          description: 'When a problem is a DP problem, and the difference between memoisation and tabulation.'
        },
        {
          title: 'LCS and Knapsack',
          youtubeId: 'NPZn9jBrX8U',
          minutes: 15,
          description: 'The two canonical DP tables, their recurrences and how to read the answer back out of the table.'
        }
      ],
      notes: [
        {
          title: 'Dynamic programming: recurrences and tables',
          premium: true,
        }
      ],
      formulas: [
        { title: 'LCS match', latex: 'L[i][j] = L[i-1][j-1] + 1', note: 'Applies when the two characters match.' },
        { title: 'LCS mismatch', latex: 'L[i][j] = \\max(L[i-1][j], L[i][j-1])', note: 'Take the better of dropping either character.' },
        { title: 'Knapsack', latex: 'K[i][w] = \\max(K[i-1][w],\\, v_i + K[i-1][w-w_i])', note: 'Pseudo-polynomial in the capacity.' }
      ],
      questions: [
        {
          text: 'The 0/1 knapsack problem is called pseudo-polynomial because',
          type: 'mcq',
          options: [
            'it is NP-complete',
            'the running time depends on the numeric value of the capacity',
            'it uses recursion',
            'it cannot be solved exactly'
          ],
          correctIndex: 1,
          difficulty: 'medium',
          source: 'practice',
          explanation:
            'The DP runs in O(nW) where W is the capacity value, not the number of bits used to write W. Doubling the numeric capacity doubles the table, so the time is polynomial in the value but exponential in the input length.'
        },
        {
          text: 'The length of the longest common subsequence of "ABCBDAB" and "BDCABA" is ____ (answer as a number).',
          type: 'numerical',
          options: [],
          correctValue: 4,
          tolerance: 0.01,
          difficulty: 'hard',
          source: 'pyq',
          year: 2023,
          verified: true,
          explanation:
            'One longest common subsequence is BCBA, which has length 4. Filling the LCS table row by row gives L[7][6] = 4. Any answer of 5 or more contradicts the table.'
        }
      ]
    }
  },

  'Theory of Computation': {
    'Regular Expressions and Finite Automata': {
      lessons: [
        {
          title: 'DFA and NFA Construction',
          youtubeId: 'Qa6csfkK7_I',
          minutes: 13,
          description: 'Designing a DFA from a language description and converting an NFA with subset construction.'
        },
        {
          title: 'Minimisation and the Pumping Lemma',
          youtubeId: 'dikEDuepOtI',
          minutes: 12,
          description: 'State minimisation, and how to prove a language is not regular with the pumping lemma.'
        }
      ],
      notes: [
        {
          title: 'Finite automata: construction, minimisation, limits',
          premium: true,
        }
      ],
      formulas: [
        { title: 'NFA to DFA bound', latex: '2^{n} \\;\\text{DFA states for } n \\text{ NFA states}', note: 'Worst case only.' },
        { title: 'Pumping lemma', latex: 'w = xyz, \\; |xy| \\le p, \\; |y| > 0, \\; xy^{i}z \\in L', note: 'One failing i is enough to disprove regularity.' }
      ],
      questions: [
        {
          text: 'The minimum number of states in a DFA accepting all binary strings that end in 01 is',
          type: 'mcq',
          options: ['2', '3', '4', '5'],
          correctIndex: 1,
          difficulty: 'medium',
          source: 'practice',
          explanation:
            'The DFA needs to remember only the longest relevant suffix. The states are: start, seen 0, and seen 01 (accepting). A trailing 1 from the accepting state moves to the seen-0 state, so three states suffice and two cannot distinguish the three cases.'
        },
        {
          text: 'Which of the following languages is NOT regular?',
          type: 'mcq',
          options: [
            'Strings over {a,b} with an even number of a',
            'Strings of the form a^n b^n for n >= 0',
            'Strings ending in ab',
            'Strings over {a,b} of length divisible by 3'
          ],
          correctIndex: 1,
          difficulty: 'medium',
          source: 'pyq',
          year: 2022,
          verified: true,
          explanation:
            'a^n b^n requires unbounded counting of the a block before the b block, which no finite automaton can do. The pumping lemma proves it: pumping y inside the a block breaks the a/b balance. The other three languages each need only finitely many states.'
        }
      ]
    }
  },

  'Operating System': {
    'CPU Scheduling': {
      lessons: [
        {
          title: 'FCFS, SJF and Round Robin',
          youtubeId: 'YzBBJYfwdi8',
          minutes: 12,
          description: 'How each scheduler picks the next process and the starvation behaviour each one introduces.'
        },
        {
          title: 'Average Waiting Time Calculations',
          youtubeId: 'VSMAjMfJ6KQ',
          minutes: 11,
          description: 'A repeatable method for waiting time and turnaround time on a Gantt chart, without arithmetic slips.'
        }
      ],
      notes: [
        {
          title: 'CPU scheduling: metrics and algorithms',
          premium: false,
        }
      ],
      formulas: [
        { title: 'Turnaround time', latex: 'TAT = C - A', note: 'Completion minus arrival.' },
        { title: 'Waiting time', latex: 'WT = TAT - B', note: 'Turnaround minus burst.' },
        { title: 'Average waiting time', latex: '\\overline{WT} = \\frac{1}{n}\\sum WT_i', note: 'Sum then divide by the process count.' }
      ],
      questions: [
        {
          text: 'Three processes arrive at time 0 with burst times 5, 3 and 2. Under non-preemptive SJF the average waiting time is ____ (answer to 2 decimal places).',
          type: 'numerical',
          options: [],
          correctValue: 2.33,
          tolerance: 0.05,
          difficulty: 'medium',
          source: 'practice',
          explanation:
            'SJF runs the shortest job first, so the order is 2, 3, 5. Waiting times are 0, 2 and 5 respectively, giving a total of 7 and an average of 7/3 = 2.33.'
        },
        {
          text: 'Which CPU scheduling algorithm can starve long processes indefinitely?',
          type: 'mcq',
          options: ['First Come First Serve', 'Shortest Job First', 'Round Robin', 'Multilevel queue with fixed quanta'],
          correctIndex: 1,
          difficulty: 'easy',
          source: 'pyq',
          year: 2021,
          verified: true,
          explanation:
            'SJF always prefers the shortest burst, so a long job keeps losing to newly arriving short jobs and may never run. FCFS is fair by arrival order, and Round Robin bounds the wait because every process gets a quantum.'
        }
      ]
    }
  },

  Databases: {
    Normalisation: {
      lessons: [
        {
          title: 'Functional Dependencies and Normal Forms',
          youtubeId: 'dR-jJimWWHA',
          minutes: 13,
          description: 'Closure of a dependency set, candidate keys, and the jump from 1NF through 3NF.'
        },
        {
          title: 'Decomposition and BCNF',
          youtubeId: 'nSnaGLtwgMc',
          minutes: 12,
          description: 'Lossless join and dependency preservation, and why BCNF sometimes forces a choice between them.'
        }
      ],
      notes: [
        {
          title: 'Normalisation: 1NF to BCNF',
          premium: true,
        }
      ],
      formulas: [
        { title: 'BCNF condition', latex: 'X \\to A \\;\\text{non-trivial} \\Rightarrow X \\text{ is a superkey}', note: 'Stricter than 3NF.' },
        { title: '3NF condition', latex: 'X \\to A \\Rightarrow X \\text{ superkey or } A \\text{ prime}', note: 'Allows a non-superkey determinant of a prime attribute.' },
        { title: 'Lossless join', latex: 'R_1 \\cap R_2 \\to R_1 \\;\\text{or}\\; R_1 \\cap R_2 \\to R_2', note: 'Sufficient condition for a binary decomposition.' }
      ],
      questions: [
        {
          text: 'A relation is in second normal form if it is in first normal form and',
          type: 'mcq',
          options: [
            'it has no transitive dependency',
            'no non-prime attribute is partially dependent on a candidate key',
            'every determinant is a superkey',
            'all attributes are atomic'
          ],
          correctIndex: 1,
          difficulty: 'medium',
          source: 'practice',
          explanation:
            '2NF removes partial dependencies, where a non-prime attribute depends on part of a composite candidate key. No transitive dependency is 3NF, every determinant being a superkey is BCNF, and atomic attributes is 1NF.'
        },
        {
          text: 'For a relation to be in BCNF, every non-trivial functional dependency X -> Y must satisfy which condition?',
          type: 'mcq',
          options: ['X is a candidate key only', 'X is a superkey', 'Y is a prime attribute', 'X and Y are disjoint'],
          correctIndex: 1,
          difficulty: 'easy',
          source: 'pyq',
          year: 2023,
          verified: true,
          explanation:
            'BCNF requires the determinant to be a superkey, which is weaker than requiring a candidate key and stronger than the 3NF allowance for a prime attribute on the right hand side.'
        }
      ]
    }
  },

  'Computer Networks': {
    'IP Addressing and Routing': {
      lessons: [
        {
          title: 'IPv4 Addressing and Subnetting',
          youtubeId: 'UHRPtNZ_Rz4',
          minutes: 14,
          description: 'Classless addressing, subnet masks, and how many usable hosts a prefix really gives you.'
        },
        {
          title: 'Routing Algorithms',
          youtubeId: 'OyBIburQl6s',
          minutes: 12,
          description: 'Distance vector versus link state, and which protocol uses which algorithm.'
        }
      ],
      notes: [
        {
          title: 'IPv4 addressing, subnetting and routing',
          premium: true,
        }
      ],
      formulas: [
        { title: 'Usable hosts', latex: '2^{32-n} - 2', note: 'Network and broadcast addresses excluded.' },
        { title: 'Block size', latex: '2^{32-n}', note: 'Step between consecutive subnets.' },
        { title: 'Dijkstra relaxation', latex: 'd(v) = \\min(d(v),\\, d(u) + w(u,v))', note: 'The core step of link state routing.' }
      ],
      questions: [
        {
          text: 'How many usable host addresses does a /27 subnet provide?',
          type: 'numerical',
          options: [],
          correctValue: 30,
          tolerance: 0.01,
          difficulty: 'medium',
          source: 'practice',
          explanation:
            'A /27 leaves 32 - 27 = 5 host bits, so there are 2^5 = 32 addresses in the block. Removing the network address and the broadcast address leaves 32 - 2 = 30 usable hosts.'
        },
        {
          text: 'Which routing protocol uses Dijkstra shortest path algorithm?',
          type: 'mcq',
          options: ['RIP', 'OSPF', 'BGP', 'DHCP'],
          correctIndex: 1,
          difficulty: 'easy',
          source: 'pyq',
          year: 2022,
          verified: true,
          explanation:
            'OSPF is a link state protocol and runs Dijkstra on the topology database. RIP uses Bellman-Ford distance vector, BGP uses path vectors, and DHCP is not a routing protocol at all.'
        }
      ]
    }
  },

  'General Aptitude': {
    'Quantitative Aptitude': {
      lessons: [
        {
          title: 'Percentages, Ratios and Averages',
          youtubeId: '8rpW_jYynKo',
          minutes: 11,
          description: 'Successive percentage change, ratio chains and the weighted average shortcut.'
        }
      ],
      notes: [
        {
          title: 'Percentages and averages: the fast methods',
          premium: false,
        }
      ],
      formulas: [
        { title: 'Successive change', latex: 'a + b + \\frac{ab}{100}', note: 'Negative signs for decreases.' },
        { title: 'Average', latex: '\\bar{x} = \\frac{1}{n}\\sum_{i=1}^{n} x_i', note: 'Total equals average times count.' }
      ],
      questions: [
        {
          text: 'A number is increased by 20% and then decreased by 20%. The net change is',
          type: 'mcq',
          options: ['no change', '4% increase', '4% decrease', '2% decrease'],
          correctIndex: 2,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'Using net = a + b + ab/100 with a = 20 and b = -20 gives 20 - 20 - 4 = -4. The second percentage acts on the larger intermediate value, so the net effect is a 4% decrease.'
        },
        {
          text: 'The average of five numbers is 20. If the number 30 is removed, the new average is ____ (answer as a number).',
          type: 'numerical',
          options: [],
          correctValue: 17.5,
          tolerance: 0.01,
          difficulty: 'easy',
          source: 'practice',
          explanation:
            'The total is 20 x 5 = 100. After removing 30 the remaining four numbers total 70, so the new average is 70/4 = 17.5.'
        }
      ]
    }
  }
};

module.exports = { ECE, CSE };
