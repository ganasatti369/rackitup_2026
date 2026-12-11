'use strict';

module.exports = {
  'Matrices: definitions and core properties': {
    coreConcepts: [
      'A matrix is more than a table: it is a compact way to represent a linear transformation or a group of simultaneous equations. Its row count and column count determine which operations are valid. Addition requires equal sizes, while multiplying an m by n matrix by an n by p matrix produces an m by p matrix. The shared inner dimension is the one that must match.',
      'Row operations can simplify a system without changing its solution set when the same operation is applied consistently. A transpose reflects the layout across the main diagonal, but it does not reverse a transformation in the way an inverse does. For a square matrix, a non-zero determinant means the transformation can be reversed; a zero determinant means at least one direction has been collapsed.'
    ],
    secondSolvedExample: {
      prompt: 'Multiply A = [[1, 2], [3, 4]] by B = [[2], [1]].',
      steps: [
        { label: 'Check the sizes:', text: 'A is 2 by 2 and B is 2 by 1, so the inner dimensions match and the result will be 2 by 1.' },
        { label: 'Calculate the first entry:', text: 'Use the first row of A: 1 x 2 + 2 x 1 = 4.' },
        { label: 'Calculate the second entry:', text: 'Use the second row: 3 x 2 + 4 x 1 = 10. The product is [[4], [10]].' }
      ]
    },
    revisionChecklist: ['Check matrix dimensions before every operation.', 'For a 2 by 2 determinant, use ad - bc.', 'A square matrix is invertible exactly when its determinant is non-zero.', 'Transpose swaps rows and columns; inverse reverses the transformation.']
  },
  'Rank, consistency and eigenvalues (long notes)': {
    coreConcepts: [
      'Rank is the number of independent pieces of information in a matrix. Row-reduce to echelon form and count the non-zero rows; elementary row operations preserve rank. For Ax = b, compare the rank of A with the rank of the augmented matrix [A|b]. A mismatch means the equations contradict one another. Equal ranks mean a solution exists, but the number of solutions still depends on the number of unknowns.',
      'Eigenvectors are special directions that a square matrix does not turn, although it may stretch or reverse them. The stretch factor is the eigenvalue. Solve det(A - lambda I) = 0 to find possible values, then substitute each value into (A - lambda I)v = 0 to find its eigenvectors. Trace and determinant provide quick checks: the eigenvalues add to the trace and multiply to the determinant.'
    ],
    secondSolvedExample: {
      prompt: 'Classify the solutions of x + y = 2 and 2x + 2y = 4.',
      steps: [
        { label: 'Write the coefficient matrix:', text: 'A = [[1, 1], [2, 2]]. The second row is twice the first, so rank(A) = 1.' },
        { label: 'Check the augmented matrix:', text: 'The augmented rows are [1, 1, 2] and [2, 2, 4]; the second is still twice the first, so rank([A|b]) = 1.' },
        { label: 'Apply the rank test:', text: 'The ranks agree, so the system is consistent. Their common rank is below the two unknowns, so there are infinitely many solutions.' }
      ]
    },
    revisionChecklist: ['Count pivots after row reduction to get rank.', 'Compare rank(A) and rank([A|b]) first.', 'A unique solution needs equal rank equal to the number of unknowns.', 'Check eigenvalue sum and product against trace and determinant.']
  },
  'Limits and extrema: the exam version': {
    coreConcepts: [
      'A limit asks what value a function approaches as its input gets close to a point. It is about nearby behaviour, so the function may have a hole or even be undefined at the point itself. Try direct substitution first. If it gives a meaningful value, that is usually the limit. If it gives 0/0, factor, rationalise, use a standard limit, or apply L’Hopital’s rule when its conditions are met.',
      'For a smooth function, an interior local maximum or minimum often occurs where the first derivative is zero. This only gives candidate points: a flat point can also be neither a maximum nor a minimum. The second derivative test classifies a candidate when the second derivative is non-zero. A positive value indicates a local minimum and a negative value indicates a local maximum. Always check endpoints when the question asks for an absolute extremum on a closed interval.'
    ],
    secondSolvedExample: {
      prompt: 'Evaluate the limit of (x^2 - 1)/(x - 1) as x approaches 1.',
      steps: [
        { label: 'Try substitution:', text: 'Substitution gives 0/0, so direct evaluation is not enough.' },
        { label: 'Factor the numerator:', text: 'x^2 - 1 = (x - 1)(x + 1). For x not equal to 1, cancel the common factor.' },
        { label: 'Evaluate the simpler limit:', text: 'The expression becomes x + 1, which approaches 2. The limit is 2 even though the original expression is undefined at x = 1.' }
      ]
    },
    revisionChecklist: ['Try direct substitution before choosing a method.', 'Use radians in trigonometric standard limits.', 'Apply L’Hopital only to 0/0 or infinity/infinity forms.', 'Check endpoints and classify stationary points.']
  },
  'Transforms: pairs, properties and ROC': {
    coreConcepts: [
      'A transform rewrites a signal as a function of a complex variable. This often turns differentiation, integration, or difference equations into algebra. The Laplace transform is used for continuous-time signals, while the z-transform is its discrete-time counterpart. Memorised transform pairs save time, but the signal definition and whether it is one-sided or two-sided determine the correct answer.',
      'The region of convergence (ROC) is part of a transform result, not an optional decoration. The same algebraic expression can describe different time signals when its ROC changes. Poles are values that make the denominator zero; the ROC cannot include a pole. For a causal rational system the ROC lies outside the outermost pole, while stability requires the appropriate stability boundary to be included.'
    ],
    secondSolvedExample: {
      prompt: 'Find the one-sided z-transform of x[n] = 2^n u[n].',
      steps: [
        { label: 'Use the definition:', text: 'X(z) = sum from n = 0 to infinity of 2^n z^(-n), a geometric series with ratio 2/z.' },
        { label: 'Sum the series:', text: 'For |2/z| < 1, X(z) = 1 / (1 - 2z^(-1)) = z / (z - 2).' },
        { label: 'State the ROC:', text: '|z| > 2. The pole is at z = 2, and the ROC excludes it.' }
      ]
    },
    revisionChecklist: ['Name the transform being used.', 'Apply time shifts with the correct exponential factor.', 'Find poles from the denominator.', 'Always state the ROC when the signal or system is not uniquely specified.']
  },
  'PN junction: built-in potential and the diode law': {
    coreConcepts: [
      'A PN junction forms when p-type material, rich in holes, meets n-type material, rich in electrons. Carriers diffuse across the boundary and leave fixed charged ions behind. This creates a depletion region and an electric field that opposes further diffusion. At equilibrium, diffusion and drift balance, so there is no net current even though carriers continue to move microscopically.',
      'Forward bias lowers the barrier and injects carriers across the junction; reverse bias raises the barrier and leaves only a small leakage current until breakdown. The diode equation describes the strong exponential dependence of forward current on voltage. Thermal voltage depends on absolute temperature and is about 26 mV near room temperature. Because the exponential is sensitive, small voltage changes can cause large current changes.'
    ],
    secondSolvedExample: {
      prompt: 'Estimate current for Is = 2 nA, forward voltage V = 52 mV, and VT = 26 mV.',
      steps: [
        { label: 'Check units and ratio:', text: 'Both voltages are in millivolts, so V/VT = 52/26 = 2.' },
        { label: 'Use the diode law:', text: 'I = Is(exp(2) - 1) = 2 nA x (7.389 - 1).' },
        { label: 'Calculate:', text: 'I is about 12.78 nA. This is a simplified ideal-diode estimate and ignores series resistance and high-level effects.' }
      ]
    },
    revisionChecklist: ['Identify whether the junction is forward or reverse biased.', 'Use consistent voltage units.', 'Keep the minus one in the diode equation unless justified.', 'At room temperature, VT is approximately 26 mV.']
  },
  'Op-amp configurations and gain derivations': {
    coreConcepts: [
      'An operational amplifier has very large open-loop gain, so feedback is used to make its behaviour predictable. For an ideal op-amp, input current is zero. With negative feedback and operation inside the output limits, the two input voltages are nearly equal. This is called a virtual short; it does not mean the inputs are physically connected.',
      'In an inverting amplifier, the input reaches the inverting node through Rin and feedback returns from the output through Rf. Since no current enters the input, the same current flows through both resistors, giving a negative gain. In a non-inverting amplifier, the input is applied to the positive terminal and the feedback divider sets a gain of at least one. Check polarity, resistor placement, and output saturation before using either formula.'
    ],
    secondSolvedExample: {
      prompt: 'A non-inverting amplifier uses Rf = 18 kOhm and Rg = 2 kOhm. Find output for an input of 0.15 V.',
      steps: [
        { label: 'Use the non-inverting gain:', text: 'Av = 1 + Rf/Rg = 1 + 18/2 = 10.' },
        { label: 'Multiply by the input:', text: 'Vout = Av x Vin = 10 x 0.15 V = 1.5 V.' },
        { label: 'Check operating range:', text: 'The result is valid only if the supply rails allow a 1.5 V output and the op-amp remains in its linear region.' }
      ]
    },
    revisionChecklist: ['Confirm negative feedback is present.', 'Ideal input currents are zero.', 'Use a negative sign for inverting gain.', 'Check whether the requested output would saturate.']
  },
  'Number systems and Boolean minimisation': {
    coreConcepts: [
      'A positional number system assigns a weight to each digit position. In binary the weights are powers of two, starting at 2^0 on the right. Hexadecimal is useful because one hex digit maps exactly to four bits. Signed arithmetic needs a representation rule; two’s complement is common because the same adder can handle positive and negative values.',
      'Boolean variables take only 0 or 1. Algebraic identities and Karnaugh maps simplify logic while preserving the truth table. A K-map places minterms so adjacent cells differ in one variable; grouping adjacent 1s removes variables that change within the group. Groups must have power-of-two size and can wrap around edges. Don’t-care entries may be used when they help produce a larger group.'
    ],
    secondSolvedExample: {
      prompt: 'Simplify F(A,B,C) = sum of minterms (1, 3, 5, 7), using A as the most significant bit.',
      steps: [
        { label: 'Write the binary minterms:', text: 'The four minterms are 001, 011, 101, and 111.' },
        { label: 'Look for the common bit:', text: 'In all four rows, C = 1. A and B take both values and therefore do not affect the output.' },
        { label: 'State the simplified function:', text: 'F = C. A four-cell K-map group gives the same result.' }
      ]
    },
    revisionChecklist: ['Read binary place values from right to left starting at 2^0.', 'Use four bits per hexadecimal digit.', 'For De Morgan’s laws, complement each input and swap AND/OR.', 'Make the largest valid K-map groups.']
  },
  'Sampling, quantisation and PCM': {
    coreConcepts: [
      'Sampling records a continuous signal at regularly spaced instants. If the signal is band-limited to a highest frequency fm, ideal reconstruction requires a sampling rate of at least 2fm. Sampling below this rate causes aliasing: different input frequencies can appear as the same sampled sequence. Real systems often sample above the minimum to allow practical filters to work.',
      'Quantisation maps each sample to one of a finite set of amplitude levels. With n bits there are 2^n levels, so increasing n reduces the spacing between levels and usually reduces quantisation noise. PCM sends the binary code for each quantised sample. Its bit rate is the sampling rate multiplied by bits per sample; include channel count if the question describes multiple channels.'
    ],
    secondSolvedExample: {
      prompt: 'A quantiser covers a 2 V peak-to-peak input range with 10 bits. Estimate the number of levels and step size.',
      steps: [
        { label: 'Count the levels:', text: 'There are 2^10 = 1024 possible codes.' },
        { label: 'Divide the range:', text: 'The ideal step size is 2 V / 1024 = 0.001953125 V.' },
        { label: 'Report the result:', text: 'The step is about 1.95 mV per level. The exact endpoint convention can change whether a system uses 1023 or 1024 intervals.' }
      ]
    },
    revisionChecklist: ['Use twice the highest frequency for the Nyquist rate.', 'State the sampling rate in samples per second.', 'PCM bit rate equals sample rate times bits per sample.', 'More bits mean more levels and smaller quantisation steps.']
  },
  'Transmission lines: reflection and matching': {
    coreConcepts: [
      'A transmission line must be treated as a distributed circuit when its length is significant compared with the signal wavelength. A travelling wave sees the line’s characteristic impedance Z0. If the load ZL differs from Z0, the boundary cannot absorb all of the incident wave and part of it reflects. The reflection coefficient is a complex ratio, so magnitude describes reflected voltage size and angle describes phase.',
      'A perfect match has zero reflection and VSWR equal to one. As reflection grows, VSWR increases. A quarter-wave transformer can match a real positive load to a real line when its characteristic impedance is chosen as the geometric mean of the two impedances. The input impedance formula depends on line length, so do not apply the quarter-wave shortcut to an arbitrary length or a complex load without checking the assumptions.'
    ],
    secondSolvedExample: {
      prompt: 'For a line with reflection-coefficient magnitude 0.2, find the VSWR.',
      steps: [
        { label: 'Use the magnitude:', text: 'VSWR = (1 + |Gamma|) / (1 - |Gamma|).' },
        { label: 'Substitute:', text: 'VSWR = 1.2 / 0.8.' },
        { label: 'Simplify:', text: 'VSWR = 1.5. A value closer to one indicates a better match.' }
      ]
    },
    revisionChecklist: ['Keep ZL and Z0 in the correct order in Gamma.', 'Use |Gamma| for VSWR.', 'A matched load has Gamma = 0 and VSWR = 1.', 'Check the quarter-wave transformer assumptions.']
  },
  'Percentages and averages: the fast methods': {
    coreConcepts: [
      'A percentage is a ratio whose denominator is 100. Always identify the base before calculating: a 10% change on 200 is not the same amount as a 10% change on 220. For successive changes, apply each change to the new value. An increase followed by an equal percentage decrease does not return to the start because the second percentage uses a larger base.',
      'An arithmetic mean divides the total by the number of observations. A weighted mean is used when observations count differently, such as marks with different credits or prices purchased in different quantities. Multiply each value by its weight, add those products, then divide by the sum of weights. A quick check is that the weighted mean lies between the smallest and largest values when all weights are positive.'
    ],
    secondSolvedExample: {
      prompt: 'A student scores 70 in a component with weight 2 and 80 in a component with weight 3. Find the weighted average.',
      steps: [
        { label: 'Multiply each score by its weight:', text: '70 x 2 = 140 and 80 x 3 = 240.' },
        { label: 'Add weighted scores and weights:', text: 'The numerator is 380 and the total weight is 5.' },
        { label: 'Divide:', text: 'Weighted average = 380/5 = 76, which lies between 70 and 80.' }
      ]
    },
    revisionChecklist: ['Write down the base for every percentage.', 'For successive changes, update the value each time.', 'Average = total divided by count.', 'Weighted average uses the sum of weights as its denominator.']
  },
  'Number representation: complements and IEEE 754': {
    coreConcepts: [
      'With n bits, an unsigned number ranges from 0 to 2^n - 1. Two’s complement uses the same n bits for signed values and has one extra negative value: -2^(n-1) through 2^(n-1)-1. To form a negative value, invert the positive bit pattern and add one. Overflow occurs when the mathematical result is outside this representable range; it is not the same as a carry out.',
      'IEEE 754 floating point stores sign, exponent, and fraction fields. A normalised binary value has the form (-1)^S x 1.F x 2^(E-bias). The leading 1 is implied, which gives one extra bit of precision without storing it. Exponent patterns at the extremes represent special values such as zero, infinity, and NaN. Convert to binary and normalise before filling the fields.'
    ],
    secondSolvedExample: {
      prompt: 'Show the IEEE 754 single-precision fields for positive 1.5.',
      steps: [
        { label: 'Convert to binary:', text: '1.5 in decimal is 1.1 in binary.' },
        { label: 'Normalise:', text: 'It is already 1.1 x 2^0, so the sign bit is 0 and the unbiased exponent is 0.' },
        { label: 'Apply the bias and fraction:', text: 'Exponent = 0 + 127 = 127 (01111111). Fraction begins 10000000000000000000000. The stored form is sign, exponent, then fraction.' }
      ]
    },
    revisionChecklist: ['Write the bit width before calculating a range.', 'Two’s-complement negation is invert then add one.', 'Check signed overflow separately from carry.', 'For normalised IEEE 754, use the exponent bias and hidden leading one.']
  },
  'Cache: mapping, AMAT and locality': {
    coreConcepts: [
      'A cache is a small, fast memory that keeps copies of recently used blocks. Temporal locality means recently used data is likely to be used again; spatial locality means nearby addresses are likely to be used. Direct mapping gives each memory block one possible line, set associativity gives it a choice within one set, and full associativity allows any line. More flexibility can reduce conflict misses but needs more comparison hardware.',
      'An address is divided into tag, index, and block offset. The offset selects a byte within a block, the index selects a set, and the tag checks whether the set contains the requested memory block. Average memory access time combines the common fast hit with the less common miss cost. Read the question’s definition of miss penalty carefully because some versions include the initial hit time and some do not.'
    ],
    secondSolvedExample: {
      prompt: 'A 32 KiB cache has 64-byte blocks and is 4-way set associative. Find the number of sets and index/offset bits.',
      steps: [
        { label: 'Convert cache capacity:', text: '32 KiB = 32768 bytes. Total lines = 32768/64 = 512.' },
        { label: 'Find sets:', text: '512 lines / 4 ways = 128 sets, requiring log2(128) = 7 index bits.' },
        { label: 'Find the byte offset:', text: 'A 64-byte block needs log2(64) = 6 offset bits. The tag uses the remaining address bits.' }
      ]
    },
    revisionChecklist: ['Identify the cache mapping before counting comparisons.', 'Offset bits come from block bytes.', 'Index bits come from the number of sets.', 'AMAT = hit time + miss rate x miss penalty under the usual definition.']
  },
  'Trees, BSTs and heaps': {
    coreConcepts: [
      'A tree is a connected structure with a root and parent-child relationships. A binary search tree keeps smaller keys to the left and larger keys to the right, which makes search efficient when the tree is balanced. However, inserting already sorted keys can create a chain, making operations as slow as a linked list. State the assumed balance before claiming logarithmic time.',
      'A heap has a different promise: each parent has priority over its children, so the maximum or minimum is at the root. The rest of the heap is not fully sorted. Heaps are commonly stored in arrays because their shape is complete. For zero-based indexing, children of index i are 2i+1 and 2i+2; for one-based indexing they are 2i and 2i+1. Traversal questions are easiest when you mark the visit rule first.'
    ],
    secondSolvedExample: {
      prompt: 'Insert 4, 2, 7, and 1 into an empty min-heap. Show the final array.',
      steps: [
        { label: 'Insert 4 and 2:', text: 'After inserting 2, swap it with 4 to restore the min-heap rule: [2, 4].' },
        { label: 'Insert 7:', text: 'It is below the root, so no swap is needed: [2, 4, 7].' },
        { label: 'Insert 1:', text: 'Append it, then swap with 4 and then 2. The array becomes [1, 2, 7, 4].' }
      ]
    },
    revisionChecklist: ['Write the traversal order before listing nodes.', 'Inorder traversal of a BST is sorted.', 'Do not assume every BST is balanced.', 'Use the correct array indexing convention for heap children.']
  },
  'Dynamic programming: recurrences and tables': {
    coreConcepts: [
      'Dynamic programming is useful when a problem has overlapping subproblems and optimal substructure. Overlap means the same smaller question appears many times; optimal substructure means an optimal answer can be built from optimal smaller answers. First define a state in plain language. For example, dp[i][w] might mean the best value using the first i items with capacity w. A precise state prevents a vague or incorrect recurrence.',
      'Next write base cases, then a recurrence that only refers to states already defined. Choose a table-filling order that respects those dependencies. A memoised recursive solution computes only needed states, while a bottom-up table avoids recursion overhead. If the question asks for the actual chosen items or path, store decisions or trace back through the table; the final numeric value alone is not the full solution.'
    ],
    secondSolvedExample: {
      prompt: 'For 0/1 knapsack, items (weight,value) are (2,3) and (3,4), with capacity 3. Find the best value.',
      steps: [
        { label: 'Define choices:', text: 'The first item fits and gives value 3. The second also fits and gives value 4.' },
        { label: 'Check whether both fit:', text: 'Their combined weight is 5, which exceeds capacity 3, so both cannot be selected.' },
        { label: 'Choose the better feasible value:', text: 'The maximum value is 4, obtained by selecting the weight-3 item.' }
      ]
    },
    revisionChecklist: ['Define exactly what each state means.', 'Set base cases before filling the table.', 'Confirm the recurrence uses smaller valid states.', 'Trace choices if the actual solution is requested.']
  },
  'Finite automata: construction, minimisation, limits': {
    coreConcepts: [
      'A finite automaton recognises a language by reading one input symbol at a time and updating a state. A DFA has exactly one transition for each state-symbol pair. An NFA may have several choices or epsilon transitions, but it does not recognise more languages than a DFA. In subset construction, one DFA state represents a set of NFA states that could currently be active.',
      'Good states remember only the part of the input history needed to decide future acceptance. For a suffix condition, states often track the longest useful suffix seen so far. Before minimising, remove unreachable states. Then group states that behave the same for every possible continuation; states in different groups must be distinguishable by some suffix. The pumping lemma can prove that a language is not regular, but cannot prove that a language is regular.'
    ],
    secondSolvedExample: {
      prompt: 'Describe a DFA that accepts binary strings containing at least one 1.',
      steps: [
        { label: 'Choose the memory needed:', text: 'Only one fact matters: have we seen a 1 yet?' },
        { label: 'Create two states:', text: 'State q0 means no 1 has appeared and is the start state. State q1 means a 1 has appeared and is accepting.' },
        { label: 'Set transitions:', text: 'On 0, q0 stays at q0 and q1 stays at q1. On 1, both states move to q1. The empty string is rejected.' }
      ]
    },
    revisionChecklist: ['A DFA transition is unique for each state and symbol.', 'Check acceptance after the entire string is read.', 'Use subset construction to convert an NFA.', 'Use the pumping lemma only as a non-regularity proof.']
  },
  'CPU scheduling: metrics and algorithms': {
    coreConcepts: [
      'Scheduling chooses which ready process receives the CPU. A Gantt chart is the safest way to solve timing questions because it records every start, stop, and preemption. First respect arrival times: a process cannot run before it enters the ready queue. Then apply the policy exactly, including tie-breaking if the question specifies it. Non-preemptive algorithms keep a selected process until it finishes; preemptive algorithms may interrupt it.',
      'For each process, completion time is the end of its final CPU segment. Turnaround time is completion minus arrival, and waiting time is turnaround minus total burst time. Response time is the first start minus arrival, which is not the same as waiting time in a preemptive schedule. Round Robin depends strongly on its quantum: a very large quantum resembles FCFS, while a very small one increases context switches.'
    ],
    secondSolvedExample: {
      prompt: 'P1 arrives at 0 with burst 4; P2 arrives at 1 with burst 3. Find waiting times under shortest remaining time first.',
      steps: [
        { label: 'Draw the schedule:', text: 'P1 runs from 0 to 1. At time 1, P1 has 3 left and P2 has 3; assume the current process wins the tie, so P1 runs to 4, then P2 runs to 7.' },
        { label: 'Find completion times:', text: 'P1 completes at 4 and P2 at 7.' },
        { label: 'Calculate waiting:', text: 'P1 turnaround is 4, so waiting is 4-4 = 0. P2 turnaround is 7-1 = 6, so waiting is 6-3 = 3.' }
      ]
    },
    revisionChecklist: ['Draw a timeline before computing averages.', 'Respect arrivals and preemption rules.', 'Turnaround = completion - arrival.', 'Waiting = turnaround - CPU burst; response time is different.']
  },
  'Normalisation: 1NF to BCNF': {
    coreConcepts: [
      'Normalisation organises related facts so that updates do not create contradictions. A functional dependency X -> Y says that equal X values must have equal Y values. Candidate keys identify rows, while a prime attribute belongs to at least one candidate key. First identify dependencies and candidate keys from the problem statement; do not infer them only from the sample rows.',
      'First normal form requires atomic values and no repeating groups. Second normal form removes partial dependency of a non-prime attribute on part of a composite candidate key. Third normal form allows a non-superkey determinant only when the dependent attribute is prime. BCNF is stricter: every determinant of a non-trivial dependency must be a superkey. A decomposition should be checked for lossless join and, when possible, dependency preservation.'
    ],
    secondSolvedExample: {
      prompt: 'In R(Student, Course, Instructor), assume (Student, Course) is a key and Course -> Instructor. Check BCNF.',
      steps: [
        { label: 'Identify the determinant:', text: 'Course determines Instructor, but Course alone does not identify a row because many students can take one course.' },
        { label: 'Test the BCNF rule:', text: 'The dependency is non-trivial and Course is not a superkey, so R violates BCNF.' },
        { label: 'Decompose:', text: 'Create CourseInstructor(Course, Instructor) and Enrolment(Student, Course). The shared Course attribute allows the original rows to be joined back.' }
      ]
    },
    revisionChecklist: ['List functional dependencies before decomposing.', 'Find candidate keys and prime attributes.', 'Check the exact 2NF, 3NF, or BCNF condition.', 'Verify lossless join and dependency preservation.']
  },
  'IPv4 addressing, subnetting and routing': {
    coreConcepts: [
      'IPv4 addresses contain 32 bits. A prefix such as /26 says that the first 26 bits identify the network and the remaining 6 bits identify addresses inside it. A subnet mask has 1s for the prefix and 0s for host bits. The block size is 2 raised to the number of host bits. In ordinary subnets, the all-zero host address names the network and the all-one host address is the broadcast, so both are excluded from usable-host counts.',
      'Routers compare a destination with routing-table prefixes and select the most specific match, called longest-prefix match. A longer prefix has more fixed network bits. When subnetting, find the block size in the changing octet, then identify the multiple containing the given address. This gives the network boundary; the next boundary minus one is broadcast. Special cases such as /31 point-to-point links may use different host-count rules, so follow the question’s stated convention.'
    ],
    secondSolvedExample: {
      prompt: 'Find the network, broadcast, and usual usable range for 192.168.10.77/27.',
      steps: [
        { label: 'Find host bits and block size:', text: 'There are 32 - 27 = 5 host bits, so each block contains 2^5 = 32 addresses.' },
        { label: 'Find the containing block:', text: 'In the last octet, blocks begin at 0, 32, 64, 96, and so on. Address 77 is in the 64-to-95 block.' },
        { label: 'Report the range:', text: 'Network is 192.168.10.64, broadcast is 192.168.10.95, and usual usable hosts are .65 through .94.' }
      ]
    },
    revisionChecklist: ['Host bits = 32 - prefix length.', 'Addresses per block = 2^host bits.', 'Find the block containing the given address.', 'Use longest-prefix match for routing decisions.']
  }
};
