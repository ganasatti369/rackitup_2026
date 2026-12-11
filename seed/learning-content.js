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
          minutes: 11,
          description:
            'Order, elements and notation. How a matrix stores a linear system and what row and column operations mean geometrically.'
        },
        {
          title: 'Types of Matrices',
          minutes: 9,
          description:
            'Square, diagonal, triangular, symmetric, skew-symmetric, orthogonal and idempotent matrices with the property each one gives you for free.'
        },
        {
          title: 'Rank of a Matrix',
          minutes: 14,
          description:
            'Rank as the number of linearly independent rows, how elementary operations preserve it, and the echelon-form shortcut used in the exam.'
        },
        {
          title: 'System of Linear Equations',
          minutes: 13,
          description:
            'Consistency conditions using rank, the difference between unique, infinite and no solution, and homogeneous systems.'
        },
        {
          title: 'Eigenvalues and Eigenvectors',
          minutes: 16,
          description:
            'Characteristic equation, the trace and determinant shortcuts, and why triangular matrices hand you their eigenvalues.'
        }
      ],
      notes: [
        {
          title: 'Matrices: definitions and core properties',
          summary: 'Free preview: order, special matrices and the properties GATE asks about most.',
          premium: false,
          body: `
<h2>1. Definition</h2>
<p>A matrix is a rectangular arrangement of <em>mn</em> numbers in <em>m</em> rows and <em>n</em> columns. Its order is written <em>m &times; n</em>. A matrix with <em>m = n</em> is square, and only square matrices have determinants and eigenvalues.</p>
<pre class="note-diagram">        n columns
      +---+---+---+
 m    | 1 | 2 | 3 |   row 1
 rows | 4 | 5 | 6 |   row 2
      +---+---+---+</pre>

<h2>2. Special matrices and what each one buys you</h2>
<table>
  <thead><tr><th>Type</th><th>Condition</th><th>Property worth memorising</th></tr></thead>
  <tbody>
    <tr><td>Diagonal</td><td>a<sub>ij</sub> = 0 for i &ne; j</td><td>Eigenvalues are the diagonal entries</td></tr>
    <tr><td>Triangular</td><td>All entries above or below the diagonal are 0</td><td>Determinant = product of diagonal entries</td></tr>
    <tr><td>Symmetric</td><td>A<sup>T</sup> = A</td><td>All eigenvalues are real</td></tr>
    <tr><td>Skew-symmetric</td><td>A<sup>T</sup> = &minus;A</td><td>Diagonal entries are 0, eigenvalues are purely imaginary</td></tr>
    <tr><td>Orthogonal</td><td>A<sup>T</sup>A = I</td><td>det(A) = &plusmn;1 and A<sup>&minus;1</sup> = A<sup>T</sup></td></tr>
    <tr><td>Idempotent</td><td>A<sup>2</sup> = A</td><td>Eigenvalues are only 0 or 1</td></tr>
  </tbody>
</table>

<h2>3. Determinant</h2>
<p>For a 2&times;2 matrix the determinant is <em>ad &minus; bc</em>. For a 3&times;3 matrix expand along any row or column using cofactors. Two facts do most of the work in the exam:</p>
<ul>
  <li>If any row or column is a linear combination of the others, det(A) = 0.</li>
  <li>det(AB) = det(A)det(B), and det(A<sup>T</sup>) = det(A).</li>
</ul>

<div class="callout"><strong>Exam habit:</strong> before expanding a 3&times;3 determinant by hand, look for a row you can turn into zeros with one subtraction. It usually saves a full minute.</div>
`,
        },
        {
          title: 'Rank, consistency and eigenvalues (long notes)',
          summary: 'Package notes: echelon form, the consistency theorem, characteristic equation and worked eigenvalue examples.',
          premium: true,
          body: `
<h2>1. Rank</h2>
<p>The rank of a matrix is the number of linearly independent rows, which equals the number of linearly independent columns, and equals the number of non-zero rows in its row echelon form.</p>
<p>For an <em>m &times; n</em> matrix A, rank(A) &le; min(m, n). If rank(A) = min(m, n) the matrix has full rank.</p>

<h2>2. Consistency of A x = b</h2>
<p>Form the augmented matrix [A | b] and reduce it. Then:</p>
<ul>
  <li><strong>rank(A) = rank([A|b]) = n</strong> &rarr; exactly one solution.</li>
  <li><strong>rank(A) = rank([A|b]) &lt; n</strong> &rarr; infinitely many solutions, with (n &minus; rank) free variables.</li>
  <li><strong>rank(A) &lt; rank([A|b])</strong> &rarr; no solution.</li>
</ul>
<p>A homogeneous system A x = 0 is always consistent, because x = 0 works. It has a non-trivial solution exactly when rank(A) &lt; n.</p>

<h2>3. Characteristic equation</h2>
<p>Eigenvalues solve det(A &minus; &lambda;I) = 0. For a 2&times;2 matrix this is</p>
<div class="formula-inline">&lambda;&sup2; &minus; (trace A)&lambda; + det(A) = 0</div>
<p>so the eigenvalues sum to the trace and multiply to the determinant. Both hold for any size: the sum of all eigenvalues equals the trace, and their product equals the determinant.</p>

<h2>4. Worked example</h2>
<p>Let A = [[4, 1], [2, 3]]. Trace = 7, determinant = 12 &minus; 2 = 10.</p>
<div class="formula-inline">&lambda;&sup2; &minus; 7&lambda; + 10 = 0 &rArr; (&lambda; &minus; 5)(&lambda; &minus; 2) = 0 &rArr; &lambda; = 5, 2</div>
<p>Check: 5 + 2 = 7 = trace, and 5 &times; 2 = 10 = determinant. If an answer violates either relation, the arithmetic is wrong.</p>

<h2>5. Triangular shortcut</h2>
<p>If A is triangular, det(A &minus; &lambda;I) is the product of (a<sub>ii</sub> &minus; &lambda;), so the eigenvalues are exactly the diagonal entries. This single fact answers a large share of GATE linear algebra questions in seconds.</p>

<div class="callout"><strong>Derivation to remember:</strong> A x = &lambda; x &rArr; (A &minus; &lambda;I)x = 0 has a non-zero solution only when A &minus; &lambda;I is singular, i.e. det(A &minus; &lambda;I) = 0. That is where the characteristic equation comes from.</div>
`,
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
          minutes: 12,
          description:
            'Standard limits, L Hopital rule and the conditions that make a piecewise function continuous at a join point.'
        },
        {
          title: 'Maxima and Minima',
          minutes: 10,
          description:
            'First and second derivative tests, and how a single-variable optimisation question is set in the exam.'
        }
      ],
      notes: [
        {
          title: 'Limits and extrema: the exam version',
          summary: 'Package notes: standard limits, L Hopital rule and the second derivative test with worked examples.',
          premium: true,
          body: `
<h2>1. Standard limits</h2>
<ul>
  <li>lim<sub>x&rarr;0</sub> (sin x)/x = 1</li>
  <li>lim<sub>x&rarr;0</sub> (1 &minus; cos x)/x&sup2; = 1/2</li>
  <li>lim<sub>x&rarr;0</sub> (e<sup>x</sup> &minus; 1)/x = 1</li>
  <li>lim<sub>x&rarr;0</sub> (1 + x)<sup>1/x</sup> = e</li>
</ul>

<h2>2. L Hopital rule</h2>
<p>If a limit has the form 0/0 or &infin;/&infin;, differentiate numerator and denominator separately and retry. Apply it repeatedly while the indeterminate form survives.</p>
<div class="formula-inline">lim<sub>x&rarr;a</sub> f(x)/g(x) = lim<sub>x&rarr;a</sub> f&prime;(x)/g&prime;(x)</div>

<h2>3. Maxima and minima, one variable</h2>
<p>Solve f&prime;(x) = 0 for the stationary points, then classify with f&prime;&prime;:</p>
<ul>
  <li>f&prime;&prime;(x) &gt; 0 &rarr; local minimum</li>
  <li>f&prime;&prime;(x) &lt; 0 &rarr; local maximum</li>
  <li>f&prime;&prime;(x) = 0 &rarr; inconclusive, test a sign change</li>
</ul>

<h2>4. Worked example</h2>
<p>f(x) = x&sup2; &minus; 4x + 7. Then f&prime;(x) = 2x &minus; 4 = 0 gives x = 2, and f&prime;&prime;(x) = 2 &gt; 0, so it is a minimum. The value is f(2) = 4 &minus; 8 + 7 = 3.</p>
<div class="callout"><strong>Shortcut:</strong> for a quadratic ax&sup2; + bx + c the extremum sits at x = &minus;b/2a. Use it and skip the derivative entirely.</div>
`,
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
          minutes: 13,
          description:
            'Definition, region of convergence and the transform pairs that cover almost every exam question.'
        },
        {
          title: 'Fourier and z-Transform Overview',
          minutes: 12,
          description:
            'How the three transforms relate, and when the z-transform region of convergence decides stability.'
        }
      ],
      notes: [
        {
          title: 'Transforms: pairs, properties and ROC',
          summary: 'Package notes: Laplace and z-transform pairs, shifting properties and the ROC stability rule.',
          premium: true,
          body: `
<h2>1. Laplace transform</h2>
<div class="formula-inline">X(s) = &int;<sub>0</sub><sup>&infin;</sup> x(t) e<sup>&minus;st</sup> dt</div>
<p>It converts a differential equation into an algebraic one, which is why circuits questions are almost always easier in the s-domain.</p>

<h2>2. Pairs worth memorising</h2>
<table>
  <thead><tr><th>x(t)</th><th>X(s)</th></tr></thead>
  <tbody>
    <tr><td>&delta;(t)</td><td>1</td></tr>
    <tr><td>u(t)</td><td>1/s</td></tr>
    <tr><td>t u(t)</td><td>1/s&sup2;</td></tr>
    <tr><td>e<sup>&minus;at</sup> u(t)</td><td>1/(s + a)</td></tr>
    <tr><td>sin(&omega;t) u(t)</td><td>&omega;/(s&sup2; + &omega;&sup2;)</td></tr>
  </tbody>
</table>

<h2>3. z-transform and stability</h2>
<p>For a causal system, stability requires every pole of X(z) to lie strictly inside the unit circle, |z| &lt; 1. For a causal continuous-time system, stability requires every pole of X(s) to lie in the open left half plane, Re(s) &lt; 0.</p>

<h2>4. Property to remember</h2>
<div class="formula-inline">L{ x(t &minus; t<sub>0</sub>) } = e<sup>&minus;s t<sub>0</sub></sup> X(s)</div>
<p>Time delay becomes a multiplication by an exponential. Frequency shift works the other way: multiplying by e<sup>at</sup> shifts the s-domain variable.</p>
<div class="callout"><strong>Common trap:</strong> the ROC is not optional. Two different time signals can share the same algebraic expression for X(s) and differ only in their region of convergence.</div>
`,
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
          minutes: 12,
          description:
            'The exponential diode law, thermal voltage and how the curve behaves in forward and reverse bias.'
        },
        {
          title: 'Junction Capacitance and Breakdown',
          minutes: 11,
          description:
            'Depletion capacitance, diffusion capacitance and the difference between Zener and avalanche breakdown.'
        }
      ],
      notes: [
        {
          title: 'PN junction: built-in potential and the diode law',
          summary: 'Free preview: the diode equation, thermal voltage and how the built-in potential is derived.',
          premium: false,
          body: `
<h2>1. The diode equation</h2>
<div class="formula-inline">I = I<sub>s</sub> ( e<sup>V / V<sub>T</sub></sup> &minus; 1 )</div>
<p>I<sub>s</sub> is the reverse saturation current, V is the applied voltage and V<sub>T</sub> is the thermal voltage.</p>
<div class="formula-inline">V<sub>T</sub> = kT / q &asymp; 26 mV at 300 K</div>

<h2>2. Built-in potential</h2>
<div class="formula-inline">V<sub>bi</sub> = V<sub>T</sub> ln( N<sub>A</sub> N<sub>D</sub> / n<sub>i</sub>&sup2; )</div>
<p>With N<sub>A</sub> = 10<sup>17</sup> cm<sup>&minus;3</sup>, N<sub>D</sub> = 10<sup>15</sup> cm<sup>&minus;3</sup> and n<sub>i</sub> = 1.5 &times; 10<sup>10</sup> cm<sup>&minus;3</sup>, the ratio is about 4.4 &times; 10<sup>11</sup> and ln of that is about 26.8, giving V<sub>bi</sub> &asymp; 0.70 V.</p>

<h2>3. Depletion width</h2>
<pre class="note-diagram">   p region        depletion        n region
  [holes]   |  -  -  +  +  |        [electrons]
            |&larr;   W   &rarr;|
</pre>
<p>The depletion region is wider on the lightly doped side. That asymmetry is the reason a p+n junction sits almost entirely in the n region.</p>

<div class="callout"><strong>Exam habit:</strong> in forward bias at 0.7 V the exponential term dominates completely, so the &minus;1 in the diode equation can be dropped. In reverse bias the same term vanishes and I &asymp; &minus;I<sub>s</sub>.</div>
`,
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
          minutes: 12,
          description:
            'Virtual short, virtual ground and the gain derivation for the inverting configuration.'
        },
        {
          title: 'Non-inverting, Summing and Comparator Circuits',
          minutes: 14,
          description:
            'The non-inverting gain, weighted summers and why an op-amp with no feedback becomes a comparator.'
        }
      ],
      notes: [
        {
          title: 'Op-amp configurations and gain derivations',
          summary: 'Package notes: virtual short, inverting and non-inverting gains, and the summer and comparator cases.',
          premium: true,
          body: `
<h2>1. Ideal op-amp assumptions</h2>
<ul>
  <li>Infinite open-loop gain, so V<sub>+</sub> = V<sub>&minus;</sub> (virtual short) when negative feedback exists.</li>
  <li>Infinite input impedance, so no current flows into the input terminals.</li>
  <li>Zero output impedance.</li>
</ul>

<h2>2. Inverting amplifier</h2>
<pre class="note-diagram">        R_f
   +---[===]---+
   |           |
   |     |\    |
Vin-+-[R_in]-|-\ |
             |  >+--- Vout
         +---|+/
         |
        GND</pre>
<p>With the virtual ground at the inverting input, the current through R<sub>in</sub> equals the current through R<sub>f</sub>:</p>
<div class="formula-inline">V<sub>out</sub> / V<sub>in</sub> = &minus; R<sub>f</sub> / R<sub>in</sub></div>
<p>The negative sign is the phase inversion, not an error in the magnitude.</p>

<h2>3. Non-inverting amplifier</h2>
<div class="formula-inline">V<sub>out</sub> / V<sub>in</sub> = 1 + R<sub>f</sub> / R<sub>in</sub></div>
<p>The gain can never fall below 1, which is why a buffer is the R<sub>f</sub> = 0 case.</p>

<h2>4. Comparator</h2>
<p>Remove the feedback and the op-amp saturates at &plusmn;V<sub>sat</sub>. The output is high when V<sub>+</sub> &gt; V<sub>&minus;</sub> and low otherwise. That is the whole circuit, and it is the basis of zero-crossing detectors.</p>

<div class="callout"><strong>Derivation to remember:</strong> the inverting gain comes from KCL at the virtual ground node, not from a memorised formula. Write (V<sub>in</sub> &minus; 0)/R<sub>in</sub> + (V<sub>out</sub> &minus; 0)/R<sub>f</sub> = 0 and the gain falls out in one line.</div>
`,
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
          minutes: 9,
          description: 'Base conversion both directions, and the grouping trick between binary and hex.'
        },
        {
          title: 'Boolean Algebra and K-Maps',
          minutes: 15,
          description: 'The identities worth knowing cold, and how a Karnaugh map turns them into a minimal expression.'
        }
      ],
      notes: [
        {
          title: 'Number systems and Boolean minimisation',
          summary: 'Free preview: base conversion, the Boolean identities and K-map grouping rules.',
          premium: false,
          body: `
<h2>1. Base conversion</h2>
<p>To convert from binary to hex, group bits in fours from the right. 1101 0111 is D7. To go the other way, expand each hex digit into four bits.</p>
<pre class="note-diagram">binary   1101 0111
group     D    7      ->  (D7)16  =  215 decimal</pre>

<h2>2. Boolean identities</h2>
<ul>
  <li>A + A&prime; = 1 and A &middot; A&prime; = 0</li>
  <li>A + AB = A and A + A&prime;B = A + B</li>
  <li>De Morgan: (A + B)&prime; = A&prime;B&prime; and (AB)&prime; = A&prime; + B&prime;</li>
</ul>

<h2>3. K-map grouping rules</h2>
<ul>
  <li>Groups must be rectangular and contain 1, 2, 4, 8 ... cells.</li>
  <li>Groups wrap around the edges of the map.</li>
  <li>Every 1 must be covered by at least one group, and groups may overlap.</li>
  <li>Bigger groups give smaller terms, so cover with the largest groups first.</li>
</ul>

<div class="callout"><strong>Exam habit:</strong> before drawing a K-map, check whether the function already simplifies by a Boolean identity. It is usually faster than filling sixteen cells.</div>
`,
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
          minutes: 13,
          description: 'The Nyquist criterion, aliasing and how quantisation error sets the noise floor.'
        },
        {
          title: 'PCM, DPCM and BER',
          minutes: 14,
          description: 'Pulse code modulation chain, companding and the bit error rate of a matched filter receiver.'
        }
      ],
      notes: [
        {
          title: 'Sampling, quantisation and PCM',
          summary: 'Package notes: Nyquist rate, SQNR, PCM bit rate and the BER expressions worth remembering.',
          premium: true,
          body: `
<h2>1. Sampling theorem</h2>
<p>A signal bandlimited to f<sub>m</sub> can be reconstructed exactly if it is sampled at</p>
<div class="formula-inline">f<sub>s</sub> &ge; 2 f<sub>m</sub></div>
<p>The factor of two is the Nyquist rate. Sampling below it folds high frequencies onto low ones, which is aliasing.</p>

<h2>2. Quantisation</h2>
<p>With L levels and n bits per sample, L = 2<sup>n</sup>. For a uniformly quantised signal the signal to quantisation noise ratio is approximately</p>
<div class="formula-inline">SQNR &asymp; 6.02 n + 1.76 dB</div>
<p>That is why every extra bit buys about 6 dB.</p>

<h2>3. PCM bit rate</h2>
<div class="formula-inline">R<sub>b</sub> = n f<sub>s</sub> = n &middot; 2 f<sub>m</sub></div>
<p>A 4 kHz voice channel sampled at 8 kHz with 8 bits per sample needs 64 kbit/s. That number is the whole telephone network in one line.</p>

<h2>4. Bit error rate</h2>
<div class="formula-inline">P<sub>b</sub> = Q( &radic;(2 E<sub>b</sub>/N<sub>0</sub>) )</div>
<p>for coherent binary PSK, where Q is the Gaussian tail function.</p>

<div class="callout"><strong>Exam habit:</strong> the Nyquist rate question is almost always a one-line answer. Read whether the question asks for the sampling rate (2f<sub>m</sub>) or the minimum number of samples in a stated interval.</div>
`,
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
          minutes: 12,
          description: 'Where Z0 comes from, the phase velocity on a line and what a quarter-wave section does.'
        },
        {
          title: 'Reflection, VSWR and the Smith Chart',
          minutes: 15,
          description: 'Reflection coefficient, standing wave ratio and reading an impedance off the Smith chart.'
        }
      ],
      notes: [
        {
          title: 'Transmission lines: reflection and matching',
          summary: 'Package notes: reflection coefficient, VSWR, quarter-wave matching and Smith chart reading.',
          premium: true,
          body: `
<h2>1. Characteristic impedance</h2>
<div class="formula-inline">Z<sub>0</sub> = &radic;( L / C )</div>
<p>For a lossless line Z<sub>0</sub> is real, so the impedance never depends on frequency and the line looks resistive.</p>

<h2>2. Reflection coefficient</h2>
<div class="formula-inline">&Gamma; = ( Z<sub>L</sub> &minus; Z<sub>0</sub> ) / ( Z<sub>L</sub> + Z<sub>0</sub> )</div>
<p>Three cases carry most marks:</p>
<ul>
  <li>Z<sub>L</sub> = Z<sub>0</sub> &rarr; &Gamma; = 0, no reflection, the line is matched.</li>
  <li>Z<sub>L</sub> = &infin; (open) &rarr; &Gamma; = +1.</li>
  <li>Z<sub>L</sub> = 0 (short) &rarr; &Gamma; = &minus;1.</li>
</ul>

<h2>3. Standing wave ratio</h2>
<div class="formula-inline">VSWR = ( 1 + |&Gamma;| ) / ( 1 &minus; |&Gamma;| )</div>
<p>VSWR ranges from 1 for a matched line to infinity for a total reflection. It is a magnitude, so it never goes negative.</p>

<h2>4. Quarter-wave transformer</h2>
<p>A section of length &lambda;/4 transforms the load impedance to</p>
<div class="formula-inline">Z<sub>in</sub> = Z<sub>0</sub>&sup2; / Z<sub>L</sub></div>
<p>which is how a real load is matched to a line without a stub.</p>

<div class="callout"><strong>Exam habit:</strong> the Smith chart question is usually faster by formula than by chart. Compute &Gamma; first, then VSWR, then decide whether the chart is even needed.</div>
`,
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
          minutes: 11,
          description: 'Successive percentage change, ratio chains and the weighted average shortcut.'
        }
      ],
      notes: [
        {
          title: 'Percentages and averages: the fast methods',
          summary: 'Free preview: successive change, ratio chaining and weighted averages without algebra.',
          premium: false,
          body: `
<h2>1. Successive percentage change</h2>
<p>Two successive changes of a% and b% are not additive. The net change is</p>
<div class="formula-inline">net = a + b + ab/100</div>
<p>A 20% rise followed by a 20% fall gives 20 &minus; 20 &minus; 4 = &minus;4%, a net decrease of 4%.</p>

<h2>2. Ratios</h2>
<p>Keep every quantity in the same unit before forming the ratio, and reduce to the smallest integers. When two ratios share a term, match the shared term first.</p>

<h2>3. Averages</h2>
<p>Total = average &times; count. When one item is removed, subtract it from the total and divide by the new count.</p>
<pre class="note-diagram">average of 5 numbers = 20  ->  total = 100
remove 30                  ->  total = 70, count = 4
new average = 70/4 = 17.5</pre>

<div class="callout"><strong>Exam habit:</strong> the deviation method beats the formula. Assume a convenient base, track only the deviations, then add the base back at the end.</div>
`,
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
          minutes: 11,
          description:
            'Order, elements and notation. How a matrix stores a linear system and what row and column operations mean geometrically.'
        },
        {
          title: 'Types of Matrices',
          minutes: 9,
          description:
            'Square, diagonal, triangular, symmetric, skew-symmetric, orthogonal and idempotent matrices with the property each one gives you for free.'
        },
        {
          title: 'Rank of a Matrix',
          minutes: 14,
          description:
            'Rank as the number of linearly independent rows, how elementary operations preserve it, and the echelon-form shortcut used in the exam.'
        },
        {
          title: 'System of Linear Equations',
          minutes: 13,
          description:
            'Consistency conditions using rank, the difference between unique, infinite and no solution, and homogeneous systems.'
        },
        {
          title: 'Eigenvalues and Eigenvectors',
          minutes: 16,
          description:
            'Characteristic equation, the trace and determinant shortcuts, and why triangular matrices hand you their eigenvalues.'
        }
      ],
      notes: [
        {
          title: 'Matrices: definitions and core properties',
          summary: 'Free preview: order, special matrices and the properties GATE asks about most.',
          premium: false,
          body: `
<h2>1. Definition</h2>
<p>A matrix is a rectangular arrangement of <em>mn</em> numbers in <em>m</em> rows and <em>n</em> columns. Its order is written <em>m &times; n</em>. Only square matrices have determinants and eigenvalues.</p>
<pre class="note-diagram">        n columns
      +---+---+---+
 m    | 1 | 2 | 3 |   row 1
 rows | 4 | 5 | 6 |   row 2
      +---+---+---+</pre>

<h2>2. Special matrices</h2>
<table>
  <thead><tr><th>Type</th><th>Condition</th><th>Property</th></tr></thead>
  <tbody>
    <tr><td>Diagonal</td><td>a<sub>ij</sub> = 0 for i &ne; j</td><td>Eigenvalues are the diagonal entries</td></tr>
    <tr><td>Triangular</td><td>One triangle is all zeros</td><td>Determinant = product of the diagonal</td></tr>
    <tr><td>Symmetric</td><td>A<sup>T</sup> = A</td><td>All eigenvalues are real</td></tr>
    <tr><td>Orthogonal</td><td>A<sup>T</sup>A = I</td><td>det(A) = &plusmn;1</td></tr>
  </tbody>
</table>

<h2>3. Determinant facts</h2>
<ul>
  <li>A repeated or dependent row makes det(A) = 0.</li>
  <li>det(AB) = det(A)det(B).</li>
  <li>det(A<sup>T</sup>) = det(A).</li>
</ul>

<div class="callout"><strong>Exam habit:</strong> a determinant question with a repeated row is a zero-determinant question. Scan for dependency before expanding.</div>
`,
        },
        {
          title: 'Rank, consistency and eigenvalues (long notes)',
          summary: 'Package notes: echelon form, the consistency theorem, characteristic equation and worked eigenvalue examples.',
          premium: true,
          body: `
<h2>1. Rank</h2>
<p>Rank is the number of linearly independent rows, equal to the number of non-zero rows in row echelon form, and bounded by min(m, n).</p>

<h2>2. Consistency of A x = b</h2>
<ul>
  <li>rank(A) = rank([A|b]) = n &rarr; exactly one solution.</li>
  <li>rank(A) = rank([A|b]) &lt; n &rarr; infinitely many solutions with n &minus; rank free variables.</li>
  <li>rank(A) &lt; rank([A|b]) &rarr; no solution.</li>
</ul>
<p>A homogeneous system is always consistent and has a non-trivial solution exactly when rank(A) &lt; n.</p>

<h2>3. Characteristic equation and shortcuts</h2>
<div class="formula-inline">&lambda;&sup2; &minus; (trace A)&lambda; + det(A) = 0</div>
<p>The eigenvalues sum to the trace and multiply to the determinant for any size. For a triangular matrix they are simply the diagonal entries.</p>

<h2>4. Worked example</h2>
<p>A = [[4, 1], [2, 3]]: trace 7, determinant 10, so &lambda;&sup2; &minus; 7&lambda; + 10 = 0 and &lambda; = 5, 2.</p>

<div class="callout"><strong>Derivation:</strong> A x = &lambda; x &rArr; (A &minus; &lambda;I) x = 0 has a non-zero solution only when det(A &minus; &lambda;I) = 0.</div>
`,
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
          minutes: 10,
          description: 'Base conversion both ways and the four-bit grouping trick between binary and hex.'
        },
        {
          title: 'Signed Numbers and Floating Point',
          minutes: 14,
          description: 'Sign-magnitude, ones and twos complement, range of each, and the IEEE 754 layout.'
        }
      ],
      notes: [
        {
          title: 'Number representation: complements and IEEE 754',
          summary: 'Free preview: twos complement, signed ranges and the IEEE 754 single precision layout.',
          premium: false,
          body: `
<h2>1. Unsigned range</h2>
<p>An n-bit unsigned integer represents 0 to 2<sup>n</sup> &minus; 1, which is 2<sup>n</sup> distinct values. Eight bits give 0 to 255.</p>

<h2>2. Twos complement</h2>
<p>To negate a number, invert every bit and add 1. An n-bit twos complement integer spans</p>
<div class="formula-inline">&minus;2<sup>n&minus;1</sup> &nbsp;to&nbsp; 2<sup>n&minus;1</sup> &minus; 1</div>
<p>so eight bits cover &minus;128 to 127. There is one more negative value than positive, because zero occupies only one code.</p>
<pre class="note-diagram">+5    = 0000 0101
invert 1111 1010
add 1  1111 1011  = -5</pre>

<h2>3. IEEE 754 single precision</h2>
<p>32 bits split as 1 sign bit, 8 exponent bits with a bias of 127, and 23 mantissa bits.</p>
<pre class="note-diagram">[S][EEEEEEEE][MMMMMMMMMMMMMMMMMMMMMMM]
 1     8                23</pre>
<p>The value is (&minus;1)<sup>S</sup> &times; 1.M &times; 2<sup>E&minus;127</sup> for normalised numbers.</p>

<div class="callout"><strong>Exam habit:</strong> the question is usually about range, not arithmetic. Remember &minus;2<sup>n&minus;1</sup> to 2<sup>n&minus;1</sup> &minus; 1 and you can answer without computing a single bit pattern.</div>
`,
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
          minutes: 14,
          description: 'Direct mapped, set associative and fully associative placement, plus the address split into tag, set and offset.'
        },
        {
          title: 'Replacement Policies and Average Access Time',
          minutes: 12,
          description: 'LRU and FIFO replacement, write policies, and the AMAT formula used in almost every cache question.'
        }
      ],
      notes: [
        {
          title: 'Cache: mapping, AMAT and locality',
          summary: 'Package notes: the three mapping schemes, AMAT derivation and a worked set-associative example.',
          premium: true,
          body: `
<h2>1. Why a hierarchy exists</h2>
<p>Locality of reference means a small fast memory near the processor captures most accesses. The hierarchy is registers, L1, L2, L3, main memory and secondary storage, each larger and slower than the one before.</p>

<h2>2. Mapping schemes</h2>
<table>
  <thead><tr><th>Scheme</th><th>Block can go to</th><th>Search cost</th></tr></thead>
  <tbody>
    <tr><td>Direct mapped</td><td>Exactly one line</td><td>One comparison</td></tr>
    <tr><td>Set associative</td><td>Any line in one set</td><td>One comparison per way</td></tr>
    <tr><td>Fully associative</td><td>Anywhere</td><td>Compare every tag</td></tr>
  </tbody>
</table>

<h2>3. Address split</h2>
<p>For a cache with S sets and block size B bytes, the offset is log<sub>2</sub>B bits and the set index is log<sub>2</sub>S bits. Everything left over is the tag.</p>
<pre class="note-diagram">[ tag ][ set index ][ block offset ]</pre>

<h2>4. Average memory access time</h2>
<div class="formula-inline">AMAT = T<sub>hit</sub> + (1 &minus; h) &times; T<sub>miss penalty</sub></div>
<p>where h is the hit ratio. A hit ratio of 0.9 with a 1 ns hit time and a 10 ns miss penalty gives AMAT = 1 + 0.1 &times; 10 = 2 ns. Do not double count the hit time inside the miss penalty.</p>

<div class="callout"><strong>Common trap:</strong> AMAT already includes the hit time. Writing T<sub>hit</sub> + (1&minus;h)(T<sub>hit</sub> + T<sub>miss</sub>) double counts it and is the most frequent wrong answer in this topic.</div>
`,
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
          minutes: 11,
          description: 'Preorder, inorder, postorder and level order, plus how to rebuild a tree from two traversals.'
        },
        {
          title: 'BST Operations and Heaps',
          minutes: 13,
          description: 'Search, insert and delete in a BST, the height bound, and the heap property with its array layout.'
        }
      ],
      notes: [
        {
          title: 'Trees, BSTs and heaps',
          summary: 'Package notes: traversal orders, BST height bounds, deletion cases and heap array indexing.',
          premium: true,
          body: `
<h2>1. Traversals</h2>
<ul>
  <li><strong>Inorder:</strong> left, root, right. On a BST this visits keys in ascending order.</li>
  <li><strong>Preorder:</strong> root, left, right. Useful for copying a tree.</li>
  <li><strong>Postorder:</strong> left, right, root. Useful for freeing a tree.</li>
  <li><strong>Level order:</strong> breadth first using a queue.</li>
</ul>

<h2>2. Height and node bounds</h2>
<div class="formula-inline">\\text{max nodes} = 2^{h} &minus; 1 \\quad \\text{min height} = \\lceil \\log_2(n+1) \\rceil</div>
<p>for a binary tree of height h with the root at height 1.</p>

<h2>3. BST deletion</h2>
<p>Three cases: a leaf is removed directly; a node with one child is replaced by that child; a node with two children is replaced by its inorder successor (the smallest key in the right subtree) and that successor is then deleted.</p>

<h2>4. Heap array layout</h2>
<pre class="note-diagram">for index i (0-based):
  parent       (i - 1) / 2
  left child   2i + 1
  right child  2i + 2</pre>

<div class="callout"><strong>Exam habit:</strong> inorder of a BST is sorted by definition. Any question that gives you an inorder traversal of a BST and asks about order can be answered without drawing the tree.</div>
`,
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
          minutes: 12,
          description: 'When a problem is a DP problem, and the difference between memoisation and tabulation.'
        },
        {
          title: 'LCS and Knapsack',
          minutes: 15,
          description: 'The two canonical DP tables, their recurrences and how to read the answer back out of the table.'
        }
      ],
      notes: [
        {
          title: 'Dynamic programming: recurrences and tables',
          summary: 'Package notes: LCS and 0/1 knapsack recurrences, complexity and how to reconstruct the solution.',
          premium: true,
          body: `
<h2>1. The two conditions</h2>
<p>A problem yields to dynamic programming when it has <em>optimal substructure</em> (an optimal solution contains optimal solutions to subproblems) and <em>overlapping subproblems</em> (the same subproblem recurs). Without the second condition, divide and conquer is enough.</p>

<h2>2. Longest common subsequence</h2>
<div class="formula-inline">L[i][j] = L[i&minus;1][j&minus;1] + 1 &nbsp;\\text{if } x_i = y_j</div>
<div class="formula-inline">L[i][j] = \\max( L[i&minus;1][j], L[i][j&minus;1] ) &nbsp;\\text{otherwise}</div>
<p>The table is (m+1) &times; (n+1) and the running time is O(mn).</p>
<pre class="note-diagram">      ""  B  D  C  A
  ""   0  0  0  0  0
  A    0  0  0  0  1
  B    0  1  1  1  1</pre>

<h2>3. 0/1 knapsack</h2>
<div class="formula-inline">K[i][w] = \\max( K[i&minus;1][w], \\; v_i + K[i&minus;1][w&minus;w_i] )</div>
<p>The running time is O(nW), which is pseudo-polynomial because W is a numeric value, not the input length.</p>

<div class="callout"><strong>Exam habit:</strong> if the question asks for the length of an LCS, fill only the last row you need. Reconstructing the actual string costs extra time and is rarely asked.</div>
`,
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
          minutes: 13,
          description: 'Designing a DFA from a language description and converting an NFA with subset construction.'
        },
        {
          title: 'Minimisation and the Pumping Lemma',
          minutes: 12,
          description: 'State minimisation, and how to prove a language is not regular with the pumping lemma.'
        }
      ],
      notes: [
        {
          title: 'Finite automata: construction, minimisation, limits',
          summary: 'Package notes: subset construction, the minimisation procedure and the pumping lemma argument.',
          premium: true,
          body: `
<h2>1. DFA versus NFA</h2>
<p>A DFA has exactly one transition per symbol per state. An NFA may have several, or none, and may use &epsilon; transitions. They accept the same class of languages, and an NFA with n states converts to a DFA with at most 2<sup>n</sup> states.</p>

<h2>2. Subset construction</h2>
<p>Each DFA state is a set of NFA states. Start from the &epsilon;-closure of the start state, then repeatedly apply the transition on each symbol and take closures.</p>
<pre class="note-diagram">NFA states {q0, q1} --a--> {q1, q2}
DFA state  A       --a-->  B</pre>

<h2>3. Minimisation</h2>
<ol>
  <li>Remove unreachable states.</li>
  <li>Partition states into final and non-final.</li>
  <li>Split any group whose states behave differently on some symbol.</li>
  <li>Repeat until stable, then merge each group into one state.</li>
</ol>

<h2>4. Pumping lemma</h2>
<p>For a regular language L there is a pumping length p such that every string w in L with |w| &ge; p can be written w = xyz with |xy| &le; p, |y| &gt; 0, and xy<sup>i</sup>z in L for every i &ge; 0. Showing one such decomposition fails for some i proves L is not regular.</p>

<div class="callout"><strong>Exam habit:</strong> count the states you actually need by remembering the last few symbols. A DFA accepting strings ending in 01 needs three states: the start, after seeing 0, and after seeing 01.</div>
`,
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
          minutes: 12,
          description: 'How each scheduler picks the next process and the starvation behaviour each one introduces.'
        },
        {
          title: 'Average Waiting Time Calculations',
          minutes: 11,
          description: 'A repeatable method for waiting time and turnaround time on a Gantt chart, without arithmetic slips.'
        }
      ],
      notes: [
        {
          title: 'CPU scheduling: metrics and algorithms',
          summary: 'Free preview: waiting time, turnaround time and a worked SJF example.',
          premium: false,
          body: `
<h2>1. The two metrics</h2>
<div class="formula-inline">TAT = Completion time &minus; Arrival time</div>
<div class="formula-inline">WT = TAT &minus; Burst time</div>
<p>Every scheduling question reduces to filling a Gantt chart and applying these two lines.</p>

<h2>2. Algorithms</h2>
<table>
  <thead><tr><th>Algorithm</th><th>Preemptive</th><th>Known problem</th></tr></thead>
  <tbody>
    <tr><td>FCFS</td><td>No</td><td>Convoy effect</td></tr>
    <tr><td>SJF</td><td>Optional (SRTF)</td><td>Starvation of long jobs</td></tr>
    <tr><td>Round Robin</td><td>Yes</td><td>Quantum size tuning</td></tr>
    <tr><td>Priority</td><td>Optional</td><td>Starvation, fixed by ageing</td></tr>
  </tbody>
</table>

<h2>3. Worked SJF example</h2>
<pre class="note-diagram">burst  5, 3, 2   (all arrive at 0)
SJF order: 2, 3, 5
waiting:   0, 2, 5
average = (0 + 2 + 5)/3 = 2.33</pre>
<p>SJF gives the minimum possible average waiting time for a fixed set of non-preemptive jobs, which is why the proof appears in theory questions.</p>

<div class="callout"><strong>Exam habit:</strong> sort by burst time first, then compute waiting times as a running sum. Computing TAT and subtracting afterwards invites one arithmetic slip per process.</div>
`,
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
          minutes: 13,
          description: 'Closure of a dependency set, candidate keys, and the jump from 1NF through 3NF.'
        },
        {
          title: 'Decomposition and BCNF',
          minutes: 12,
          description: 'Lossless join and dependency preservation, and why BCNF sometimes forces a choice between them.'
        }
      ],
      notes: [
        {
          title: 'Normalisation: 1NF to BCNF',
          summary: 'Package notes: functional dependencies, candidate keys, the normal form definitions and lossless join.',
          premium: true,
          body: `
<h2>1. Functional dependency</h2>
<p>X &rarr; Y means any two tuples agreeing on X must agree on Y. The closure X<sup>+</sup> is every attribute determined by X, computed by repeatedly applying the dependencies until nothing new appears.</p>

<h2>2. Candidate key</h2>
<p>A candidate key is a minimal set of attributes whose closure is all attributes. Minimal means no proper subset has the same closure.</p>

<h2>3. The normal forms</h2>
<table>
  <thead><tr><th>Form</th><th>Condition</th></tr></thead>
  <tbody>
    <tr><td>1NF</td><td>All attributes are atomic</td></tr>
    <tr><td>2NF</td><td>1NF and no non-prime attribute partially depends on a candidate key</td></tr>
    <tr><td>3NF</td><td>For every X &rarr; A, either X is a superkey or A is prime</td></tr>
    <tr><td>BCNF</td><td>For every non-trivial X &rarr; A, X is a superkey</td></tr>
  </tbody>
</table>

<h2>4. Decomposition properties</h2>
<ul>
  <li><strong>Lossless join:</strong> the natural join of the pieces must reproduce the original relation exactly.</li>
  <li><strong>Dependency preserving:</strong> every original dependency must be enforceable from one of the pieces alone.</li>
</ul>
<p>3NF guarantees both. BCNF guarantees lossless join but not always dependency preservation, which is the trade-off most exam questions are really about.</p>

<div class="callout"><strong>Exam habit:</strong> compute the closure of each attribute set first. Almost every normalisation question is answered by knowing the candidate keys, and the closure is the only reliable way to find them.</div>
`,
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
          minutes: 14,
          description: 'Classless addressing, subnet masks, and how many usable hosts a prefix really gives you.'
        },
        {
          title: 'Routing Algorithms',
          minutes: 12,
          description: 'Distance vector versus link state, and which protocol uses which algorithm.'
        }
      ],
      notes: [
        {
          title: 'IPv4 addressing, subnetting and routing',
          summary: 'Package notes: prefix maths, usable host counts, and the distance vector versus link state comparison.',
          premium: true,
          body: `
<h2>1. Prefix and mask</h2>
<p>A /n prefix fixes the first n bits as the network. The mask has n ones followed by 32 &minus; n zeros. A /27 mask is 255.255.255.224.</p>
<div class="formula-inline">\\text{hosts} = 2^{32-n} &minus; 2</div>
<p>The two addresses subtracted are the network address and the broadcast address.</p>
<pre class="note-diagram">/27 -> 32 - 27 = 5 host bits
2^5 = 32 addresses, 30 usable hosts
block size 32: .0 .32 .64 .96 ...</pre>

<h2>2. Subnetting a block</h2>
<p>To split a /24 into four equal subnets, borrow two bits: each subnet becomes /26 with 62 usable hosts, and the block size is 64.</p>

<h2>3. Routing algorithms</h2>
<table>
  <thead><tr><th>Algorithm</th><th>Type</th><th>Protocol</th></tr></thead>
  <tbody>
    <tr><td>Distance vector</td><td>Bellman-Ford</td><td>RIP</td></tr>
    <tr><td>Link state</td><td>Dijkstra</td><td>OSPF, IS-IS</td></tr>
    <tr><td>Path vector</td><td>Policy based</td><td>BGP</td></tr>
  </tbody>
</table>

<div class="callout"><strong>Exam habit:</strong> for any prefix question, write the host bit count first. Every other number (block size, usable hosts, next subnet) follows from it in one step.</div>
`,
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
          minutes: 11,
          description: 'Successive percentage change, ratio chains and the weighted average shortcut.'
        }
      ],
      notes: [
        {
          title: 'Percentages and averages: the fast methods',
          summary: 'Free preview: successive change, ratio chaining and weighted averages without algebra.',
          premium: false,
          body: `
<h2>1. Successive percentage change</h2>
<div class="formula-inline">net = a + b + ab/100</div>
<p>A 20% rise then a 20% fall gives 20 &minus; 20 &minus; 4 = &minus;4%, a net decrease.</p>

<h2>2. Averages</h2>
<p>Total = average &times; count. When an item is removed, subtract it and divide by the new count.</p>
<pre class="note-diagram">average of 5 = 20  ->  total 100
remove 30          ->  total 70 over 4
new average = 17.5</pre>

<div class="callout"><strong>Exam habit:</strong> work with deviations from a convenient base instead of the full numbers.</div>
`,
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
