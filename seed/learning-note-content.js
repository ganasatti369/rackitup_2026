'use strict';

module.exports = {
  'Matrices: definitions and core properties': {
    overview: 'A matrix is a rectangular table of numbers arranged in rows and columns. Its size tells you how many rows and columns it has, and special patterns in those numbers make calculations quicker.',
    keyPoints: [
      { lead: 'Size:', text: 'An m by n matrix has m rows and n columns.' },
      { lead: 'Square matrix:', text: 'It has the same number of rows and columns. Determinants and eigenvalues are defined for square matrices.' },
      { lead: 'Diagonal matrix:', text: 'All entries away from the main diagonal are zero.' },
      { lead: 'Transpose:', text: 'A transpose swaps rows and columns; a symmetric matrix equals its transpose.' }
    ],
    workedExample: {
      prompt: 'Find the determinant of [[2, 1], [3, 4]].',
      steps: [
        { label: 'Use the 2 by 2 rule:', text: 'Multiply the main diagonal: 2 x 4 = 8.' },
        { label: 'Multiply the other diagonal:', text: '1 x 3 = 3.' },
        { label: 'Subtract:', text: 'The determinant is 8 - 3 = 5, so the matrix is invertible.' }
      ]
    },
    commonMistakes: [
      'Check matrix sizes before adding or multiplying matrices.',
      'Do not confuse a matrix transpose with its inverse.',
      'A zero determinant means the matrix has no inverse.'
    ],
    quickSummary: 'Read the matrix size first. For a 2 by 2 matrix, determinant = ad - bc; a non-zero determinant means an inverse exists.'
  },
  'Rank, consistency and eigenvalues (long notes)': {
    overview: 'Rank counts how many rows or columns contain independent information. It helps decide whether a system of equations has no solution, one solution, or many solutions; eigenvalues describe how a square matrix stretches certain directions.',
    keyPoints: [
      { lead: 'Rank:', text: 'After row reduction, count the non-zero rows.' },
      { lead: 'No solution:', text: 'The augmented matrix has a higher rank than the coefficient matrix.' },
      { lead: 'Unique solution:', text: 'Both ranks are equal to the number of unknowns.' },
      { lead: 'Eigenvalues:', text: 'They solve det(A - lambda I) = 0; their sum is the trace for a square matrix.' }
    ],
    workedExample: {
      prompt: 'For A = [[4, 1], [2, 3]], find its eigenvalues using its trace and determinant.',
      steps: [
        { label: 'Find the trace:', text: '4 + 3 = 7.' },
        { label: 'Find the determinant:', text: '4 x 3 - 1 x 2 = 10.' },
        { label: 'Form the equation:', text: 'lambda squared - 7 lambda + 10 = 0, which factors to (lambda - 5)(lambda - 2) = 0.' },
        { label: 'Read the answers:', text: 'The eigenvalues are 5 and 2. They add to 7 and multiply to 10.' }
      ]
    },
    commonMistakes: [
      'Compare the ranks of both matrices before deciding whether a system is consistent.',
      'For a unique solution, the common rank must also equal the number of unknowns.',
      'Check eigenvalues against the trace and determinant to catch arithmetic errors.'
    ],
    quickSummary: 'Use ranks to count solutions: unequal ranks mean none; equal full rank means one; equal lower rank means infinitely many. Eigenvalues come from det(A - lambda I) = 0.'
  },
  'Limits and extrema: the exam version': {
    overview: 'A limit describes the value a function approaches near a point, even when the function is not defined there. A maximum or minimum is a turning point, and derivatives help locate and classify it.',
    keyPoints: [
      { lead: 'Standard limit:', text: 'As x approaches zero, sin(x)/x approaches 1 when x is measured in radians.' },
      { lead: 'L Hopital rule:', text: 'For a 0/0 or infinity/infinity form, differentiate the top and bottom separately and try the limit again.' },
      { lead: 'Stationary point:', text: 'Find candidates by solving f prime(x) = 0.' },
      { lead: 'Second derivative:', text: 'A positive value gives a local minimum; a negative value gives a local maximum.' }
    ],
    workedExample: {
      prompt: 'Find and classify the turning point of f(x) = x squared - 4x + 5.',
      steps: [
        { label: 'Differentiate:', text: 'f prime(x) = 2x - 4.' },
        { label: 'Set the derivative to zero:', text: '2x - 4 = 0, so x = 2.' },
        { label: 'Check the second derivative:', text: 'f double-prime(x) = 2, which is positive.' },
        { label: 'State the result:', text: 'There is a minimum at x = 2, where f(2) = 1.' }
      ]
    },
    commonMistakes: [
      'Use radians in trigonometric standard limits.',
      'Apply L Hopital rule only after confirming the expression is 0/0 or infinity/infinity.',
      'A zero first derivative is only a candidate; check the second derivative or nearby values.'
    ],
    quickSummary: 'Differentiate to find stationary points, then use the second derivative to classify them. Use L Hopital only for the correct indeterminate forms.'
  },
  'Transforms: pairs, properties and ROC': {
    overview: 'A transform changes a signal into a form that is easier to study. Laplace transforms are useful for continuous-time systems, while z-transforms are used for discrete-time systems; the region of convergence helps identify stability and causality.',
    keyPoints: [
      { lead: 'Laplace of 1:', text: 'It is 1/s, for real part of s greater than zero.' },
      { lead: 'Time delay:', text: 'A delay of t0 multiplies the transform by exp(-s t0).' },
      { lead: 'Poles:', text: 'They are values that make the transform denominator zero.' },
      { lead: 'Stability:', text: 'A continuous-time stable system has poles in the left half-plane; a discrete-time stable system has poles inside the unit circle.' }
    ],
    workedExample: {
      prompt: 'Find the Laplace transform of x(t) = 3 exp(2t) for t >= 0.',
      steps: [
        { label: 'Recall the pair:', text: 'The transform of exp(at) is 1/(s-a), for real part of s greater than a.' },
        { label: 'Scale by 3:', text: 'The transform is 3/(s-2).' },
        { label: 'Give the region:', text: 'The region of convergence is real part of s greater than 2.' }
      ]
    },
    commonMistakes: [
      'Do not forget the region of convergence when giving a transform.',
      'A delay creates an exponential factor; it does not change the original signal amplitude.',
      'Do not mix the continuous-time left-half-plane rule with the discrete-time unit-circle rule.'
    ],
    quickSummary: 'Know the common transform pairs, apply shifting carefully, and always state the region of convergence when it matters.'
  },
  'PN junction: built-in potential and the diode law': {
    overview: 'A PN junction joins p-type and n-type semiconductor material. The junction creates a built-in electric barrier, and an applied voltage can make current rise very quickly in the forward direction.',
    keyPoints: [
      { lead: 'Forward bias:', text: 'The barrier becomes smaller and current flows strongly.' },
      { lead: 'Reverse bias:', text: 'The barrier becomes larger and only a small leakage current usually flows.' },
      { lead: 'Diode law:', text: 'Current depends exponentially on voltage: I = Is(exp(V/Vt) - 1).' },
      { lead: 'Thermal voltage:', text: 'At room temperature it is about 26 mV.' }
    ],
    workedExample: {
      prompt: 'Estimate the current factor exp(V/Vt) for a forward voltage of 52 mV at room temperature.',
      steps: [
        { label: 'Write the ratio:', text: 'V/Vt = 52 mV / 26 mV = 2.' },
        { label: 'Substitute:', text: 'The exponential factor is exp(2), about 7.39.' },
        { label: 'Interpret:', text: 'The exponential part is about 7.39 times Is; for an exact diode current, subtract 1 as in the diode equation.' }
      ]
    },
    commonMistakes: [
      'Use volts for both V and Vt, or use millivolts for both; do not mix units.',
      'Do not treat the forward voltage as the current itself.',
      'Keep the minus one in the diode equation unless a forward-bias approximation is justified.'
    ],
    quickSummary: 'Forward bias lowers the junction barrier. The diode current changes exponentially with voltage, and room-temperature Vt is about 26 mV.'
  },
  'Op-amp configurations and gain derivations': {
    overview: 'An operational amplifier can perform many useful jobs when connected with feedback components. For an ideal op-amp with negative feedback, the input currents are zero and the two input voltages are almost equal.',
    keyPoints: [
      { lead: 'Ideal input current:', text: 'Treat current into either input as zero.' },
      { lead: 'Virtual short:', text: 'With negative feedback in its linear range, V+ is approximately equal to V-.' },
      { lead: 'Inverting gain:', text: 'The output-to-input ratio is -Rf/Rin.' },
      { lead: 'Non-inverting gain:', text: 'The gain is 1 + Rf/Rg and is at least one.' }
    ],
    workedExample: {
      prompt: 'An inverting amplifier has Rin = 2 kOhm and Rf = 10 kOhm. Find its gain and output for a 0.2 V input.',
      steps: [
        { label: 'Find the gain:', text: 'Gain = -Rf/Rin = -10/2 = -5.' },
        { label: 'Multiply by the input:', text: 'Output = -5 x 0.2 V = -1 V.' },
        { label: 'Interpret the sign:', text: 'The negative sign means the output is inverted relative to the input.' }
      ]
    },
    commonMistakes: [
      'Use the virtual-short idea only when negative feedback keeps the op-amp in its linear range.',
      'Keep the minus sign for an inverting amplifier.',
      'A comparator is not operating as a linear feedback amplifier.'
    ],
    quickSummary: 'For ideal negative-feedback circuits, input current is zero and V+ is about V-. The inverting gain is negative; the non-inverting gain is at least one.'
  },
  'Number systems and Boolean minimisation': {
    overview: 'Digital circuits store information as bits, so numbers can be written in binary, octal, decimal, or hexadecimal. Boolean algebra describes logic, and Karnaugh maps help simplify a logic expression without changing its output.',
    keyPoints: [
      { lead: 'Place value:', text: 'A binary digit at position k contributes its value times 2 to the power k.' },
      { lead: 'Hexadecimal:', text: 'One hexadecimal digit represents four binary bits.' },
      { lead: 'De Morgan:', text: 'When a NOT bar crosses brackets, swap AND and OR and complement each input.' },
      { lead: 'K-map groups:', text: 'Make power-of-two groups as large as possible; edges wrap around.' }
    ],
    workedExample: {
      prompt: 'Convert binary 1011 to decimal, then simplify A + A B.',
      steps: [
        { label: 'Expand the binary number:', text: '1011 = 1x8 + 0x4 + 1x2 + 1x1.' },
        { label: 'Add the place values:', text: '8 + 2 + 1 = 11.' },
        { label: 'Use absorption:', text: 'A + A B = A, because when A is 1 the whole expression is already 1, and when A is 0 both terms are 0.' }
      ]
    },
    commonMistakes: [
      'Start binary place values at 2 to the power zero on the right.',
      'Do not group a K-map cell more than once unless the overlap helps form larger groups.',
      'For De Morgan rules, swap the operator as well as complementing each input.'
    ],
    quickSummary: 'Convert numbers with place values. Simplify logic with Boolean identities or largest valid K-map groups, remembering wrap-around edges.'
  },
  'Sampling, quantisation and PCM': {
    overview: 'Sampling turns a continuous signal into a sequence of measurements. Quantisation rounds each measurement to one of a limited number of levels, and pulse code modulation stores each rounded value as bits.',
    keyPoints: [
      { lead: 'Nyquist condition:', text: 'Sample at least twice the highest signal frequency to avoid aliasing for a band-limited signal.' },
      { lead: 'Quantisation:', text: 'More bits give more levels and usually less rounding noise.' },
      { lead: 'PCM bit rate:', text: 'Multiply samples per second by bits per sample.' },
      { lead: 'Extra bit:', text: 'For an ideal uniform quantiser, each additional bit improves SQNR by about 6 dB.' }
    ],
    workedExample: {
      prompt: 'A 4 kHz signal is sampled at 10 kHz and each sample uses 8 bits. Find the minimum Nyquist rate and the PCM bit rate.',
      steps: [
        { label: 'Find the Nyquist rate:', text: '2 x 4 kHz = 8,000 samples per second.' },
        { label: 'Check the chosen rate:', text: '10,000 samples per second is above 8,000, so it meets the minimum condition.' },
        { label: 'Find the bit rate:', text: '10,000 x 8 = 80,000 bits per second, or 80 kb/s.' }
      ]
    },
    commonMistakes: [
      'Use twice the highest frequency, not twice the signal bandwidth unless the problem defines it that way.',
      'Include bits per sample when calculating bit rate.',
      'Nyquist sampling is a theoretical minimum; practical systems may use a margin.'
    ],
    quickSummary: 'Sample at least twice the highest frequency. PCM bit rate is sample rate times bits per sample; more bits reduce quantisation noise.'
  },
  'Transmission lines: reflection and matching': {
    overview: 'A transmission line carries a signal between a source and a load. If the load impedance does not match the line, some of the signal reflects back; matching reduces that reflection.',
    keyPoints: [
      { lead: 'Matched load:', text: 'When load impedance equals characteristic impedance, the reflection coefficient is zero.' },
      { lead: 'Reflection coefficient:', text: 'Gamma = (ZL - Z0)/(ZL + Z0).' },
      { lead: 'VSWR:', text: 'A perfect match has VSWR 1; larger values mean more mismatch.' },
      { lead: 'Quarter-wave transformer:', text: 'For real positive impedances, a quarter-wave section can match a load using Zt = square root of (Z0 ZL).' }
    ],
    workedExample: {
      prompt: 'A 50 ohm line is connected to a 75 ohm load. Find the reflection coefficient.',
      steps: [
        { label: 'Write the formula:', text: 'Gamma = (ZL - Z0)/(ZL + Z0).' },
        { label: 'Substitute values:', text: '(75 - 50)/(75 + 50) = 25/125.' },
        { label: 'Simplify:', text: 'Gamma = 0.2, so the reflected voltage wave is 20 percent of the incident wave.' }
      ]
    },
    commonMistakes: [
      'Keep the load and line impedances in the correct positions in the numerator.',
      'Use magnitude of Gamma when calculating VSWR.',
      'Do not use the quarter-wave formula without checking its assumptions and the required line length.'
    ],
    quickSummary: 'Impedance mismatch causes reflection. Gamma measures it, VSWR is 1 for a match, and a quarter-wave section can match suitable real loads.'
  },
  'Percentages and averages: the fast methods': {
    overview: 'Percentages compare an amount with a base of 100, while an average shares a total evenly across items. These ideas appear in discounts, population changes, mixtures, and exam score problems.',
    keyPoints: [
      { lead: 'Percentage of a value:', text: 'Convert the percent to a fraction and multiply by the base value.' },
      { lead: 'Successive changes:', text: 'Apply each percentage to the new value, not always to the original.' },
      { lead: 'Average:', text: 'Average = total divided by count.' },
      { lead: 'Weighted average:', text: 'Multiply each value by its weight, add the results, then divide by the total weight.' }
    ],
    workedExample: {
      prompt: 'A price of Rs 200 increases by 10 percent and then decreases by 10 percent. Find the final price.',
      steps: [
        { label: 'Apply the increase:', text: '10 percent of 200 is 20, so the new price is Rs 220.' },
        { label: 'Apply the decrease to the new price:', text: '10 percent of 220 is 22.' },
        { label: 'Find the final price:', text: '220 - 22 = Rs 198, which is 1 percent below the starting price.' }
      ]
    },
    commonMistakes: [
      'Do not assume an increase and equal percentage decrease cancel out.',
      'Check what value the percentage is based on.',
      'For a weighted average, divide by the sum of weights, not by the number of values.'
    ],
    quickSummary: 'Track the base for every percentage. Average is total divided by count; weighted average also accounts for how much each value counts.'
  },
  'Number representation: complements and IEEE 754': {
    overview: 'Computers store numbers using a fixed number of bits. Unsigned bits represent non-negative values, two complement represents signed integers, and IEEE 754 uses sign, exponent, and fraction fields for floating-point values.',
    keyPoints: [
      { lead: 'Unsigned n-bit range:', text: 'It runs from 0 to 2^n - 1.' },
      { lead: 'Two-complement n-bit range:', text: 'It runs from -2^(n-1) to 2^(n-1) - 1.' },
      { lead: 'Negation:', text: 'Invert every bit and add 1.' },
      { lead: 'Single precision:', text: 'IEEE 754 uses 1 sign bit, 8 exponent bits, and 23 fraction bits; the exponent bias is 127.' }
    ],
    workedExample: {
      prompt: 'Write -5 in 8-bit two-complement form.',
      steps: [
        { label: 'Write positive 5:', text: '00000101.' },
        { label: 'Invert the bits:', text: '11111010.' },
        { label: 'Add 1:', text: '11111011 is the 8-bit representation of -5.' }
      ]
    },
    commonMistakes: [
      'The two-complement range has one more negative value than positive values.',
      'After inverting bits, remember to add 1.',
      'Do not count the hidden leading 1 as part of the stored IEEE 754 fraction for normalised values.'
    ],
    quickSummary: 'Unsigned values start at zero. For two complement, invert and add one; IEEE 754 separates sign, exponent, and fraction.'
  },
  'Cache: mapping, AMAT and locality': {
    overview: 'A cache keeps recently used data close to the processor so most reads finish quickly. Mapping decides where a memory block may go, and locality explains why recently used or nearby data is likely to be used again.',
    keyPoints: [
      { lead: 'Direct mapped:', text: 'Each memory block has exactly one possible cache line.' },
      { lead: 'Fully associative:', text: 'A block may be stored in any cache line.' },
      { lead: 'Set associative:', text: 'A block maps to one set and may use any line inside that set.' },
      { lead: 'AMAT:', text: 'Average access time = hit time + miss rate x miss penalty.' }
    ],
    workedExample: {
      prompt: 'A cache has a 2 ns hit time, a 5 percent miss rate, and a 40 ns miss penalty. Find AMAT.',
      steps: [
        { label: 'Convert the miss rate:', text: '5 percent = 0.05.' },
        { label: 'Multiply by the miss penalty:', text: '0.05 x 40 ns = 2 ns.' },
        { label: 'Add hit time:', text: 'AMAT = 2 ns + 2 ns = 4 ns.' }
      ]
    },
    commonMistakes: [
      'Use the miss rate, not the hit rate, in the AMAT penalty term.',
      'Check whether a problem defines miss penalty as including or excluding hit time.',
      'Set index bits from the number of sets and offset bits from bytes per block.'
    ],
    quickSummary: 'Caches work because of locality. Learn the mapping options and calculate AMAT as hit time plus miss rate times miss penalty.'
  },
  'Trees, BSTs and heaps': {
    overview: 'A tree stores data in a parent-child structure. A binary search tree keeps smaller values to the left and larger values to the right, while a heap keeps its highest- or lowest-priority value at the root.',
    keyPoints: [
      { lead: 'Preorder:', text: 'Visit root, then left subtree, then right subtree.' },
      { lead: 'Inorder:', text: 'Visit left subtree, root, then right subtree; a BST gives sorted order.' },
      { lead: 'Postorder:', text: 'Visit left subtree, right subtree, then root.' },
      { lead: 'Zero-based heap array:', text: 'For index i, children are at 2i+1 and 2i+2.' }
    ],
    workedExample: {
      prompt: 'Insert 5, 3, and 7 into an empty binary search tree, then list its inorder traversal.',
      steps: [
        { label: 'Insert 5:', text: 'It becomes the root.' },
        { label: 'Insert 3:', text: '3 is smaller than 5, so it becomes the left child.' },
        { label: 'Insert 7:', text: '7 is larger than 5, so it becomes the right child.' },
        { label: 'Traverse inorder:', text: 'Visit left, root, right: 3, 5, 7.' }
      ]
    },
    commonMistakes: [
      'State the traversal order before writing the sequence.',
      'A BST can become unbalanced; its height is not always logarithmic.',
      'Use the correct child-index formula for zero-based or one-based arrays.'
    ],
    quickSummary: 'Inorder traversal of a BST is sorted. A heap is not fully sorted; it only guarantees the parent-child priority rule.'
  },
  'Dynamic programming: recurrences and tables': {
    overview: 'Dynamic programming solves a problem by reusing answers to smaller subproblems. It works well when subproblems repeat and an optimal solution can be built from optimal smaller solutions.',
    keyPoints: [
      { lead: 'State:', text: 'Define exactly what each table entry means.' },
      { lead: 'Base cases:', text: 'Set the smallest known answers before filling the rest.' },
      { lead: 'Recurrence:', text: 'Express each answer using already defined smaller states.' },
      { lead: 'Reconstruction:', text: 'Store choices or trace the table backward to recover an actual solution.' }
    ],
    workedExample: {
      prompt: 'Find the length of the longest common subsequence of "AB" and "AC".',
      steps: [
        { label: 'Compare the first characters:', text: 'A matches A, so the best length is 1 plus the answer for the remaining suffixes.' },
        { label: 'Compare the next characters:', text: 'B and C do not match, so keep the larger result from dropping one character from either string.' },
        { label: 'Read the table result:', text: 'The longest common subsequence is "A", with length 1.' }
      ]
    },
    commonMistakes: [
      'Write down what a state represents before writing the recurrence.',
      'Include valid base cases to avoid reading outside the table.',
      'Do not confuse the value of the best answer with the choices needed to reconstruct it.'
    ],
    quickSummary: 'Define a state, set base cases, write a recurrence, fill the table in dependency order, and trace back if the actual solution is needed.'
  },
  'Finite automata: construction, minimisation, limits': {
    overview: 'A finite automaton reads a string one symbol at a time and changes state. A deterministic automaton has one next state for each symbol, while a nondeterministic one may have several choices; both recognise the same regular languages.',
    keyPoints: [
      { lead: 'DFA:', text: 'For every state and input symbol, there is exactly one next state.' },
      { lead: 'NFA:', text: 'It may have multiple choices or epsilon transitions.' },
      { lead: 'Subset construction:', text: 'Each DFA state represents a set of NFA states.' },
      { lead: 'Minimisation:', text: 'Remove unreachable states, then merge states that cannot be distinguished by any input string.' }
    ],
    workedExample: {
      prompt: 'Describe a small DFA that accepts binary strings ending in 01.',
      steps: [
        { label: 'Track the useful suffix:', text: 'Use one state for no useful trailing 0, one for a trailing 0, and one accepting state for a trailing 01.' },
        { label: 'Read a 0:', text: 'Move to the state that remembers a trailing 0.' },
        { label: 'Read 1 after that 0:', text: 'Move to the accepting state because the string now ends in 01.' },
        { label: 'Continue reading:', text: 'Update the remembered suffix so acceptance always means the last two bits are 01.' }
      ]
    },
    commonMistakes: [
      'An NFA and an equivalent DFA may have different numbers of states.',
      'Do not confuse accepting a prefix with accepting the entire input string.',
      'To prove a language is not regular, use the pumping lemma carefully; it is not a method for proving regularity.'
    ],
    quickSummary: 'Automata remember only a finite amount of information. Design states around the input history needed to decide whether the whole string is accepted.'
  },
  'CPU scheduling: metrics and algorithms': {
    overview: 'A CPU scheduler chooses which ready process runs next. Scheduling questions usually ask for waiting time or turnaround time, which can be calculated from a timeline.',
    keyPoints: [
      { lead: 'Turnaround time:', text: 'Completion time minus arrival time.' },
      { lead: 'Waiting time:', text: 'Turnaround time minus CPU burst time.' },
      { lead: 'SJF:', text: 'Shortest Job First chooses the smallest available burst; preemptive SJF is also called shortest remaining time first.' },
      { lead: 'Round Robin:', text: 'Each process gets a time slice, then returns to the ready queue if unfinished.' }
    ],
    workedExample: {
      prompt: 'Three jobs arrive at time zero with burst times 5, 3, and 2. Find average waiting time using non-preemptive SJF.',
      steps: [
        { label: 'Order the jobs:', text: 'SJF runs bursts 2, 3, then 5.' },
        { label: 'Find waiting times:', text: 'They are 0, 2, and 5 time units.' },
        { label: 'Average them:', text: '(0 + 2 + 5) / 3 = 2.33 time units.' }
      ]
    },
    commonMistakes: [
      'Account for arrival times; a short job cannot run before it arrives.',
      'For preemptive scheduling, update remaining time whenever a new process arrives.',
      'Waiting time is not the same as turnaround time.'
    ],
    quickSummary: 'Draw the schedule first. Turnaround = completion - arrival; waiting = turnaround - burst.'
  },
  'Normalisation: 1NF to BCNF': {
    overview: 'Database normalisation organises tables to reduce repeated facts and update errors. Functional dependencies show which values determine other values, and normal forms set rules for how those facts should be stored.',
    keyPoints: [
      { lead: 'Functional dependency:', text: 'X determines Y when each X value is associated with only one Y value.' },
      { lead: '1NF:', text: 'Each cell contains one value, not a list of repeating values.' },
      { lead: '2NF:', text: 'A non-key attribute depends on the whole candidate key, not just part of a composite key.' },
      { lead: 'BCNF:', text: 'Every determinant of a non-trivial dependency is a superkey.' }
    ],
    workedExample: {
      prompt: 'In ENROLMENT(student_id, course_id, student_name, grade), assume student_name depends only on student_id and grade depends on both key columns. Identify the partial dependency.',
      steps: [
        { label: 'Find the composite key:', text: 'Assume (student_id, course_id) identifies one enrolment.' },
        { label: 'Check student_name:', text: 'student_id alone determines student_name, so it depends on only part of the composite key.' },
        { label: 'Identify the issue:', text: 'This is a partial dependency and violates 2NF when the attributes are otherwise atomic.' },
        { label: 'Separate the facts:', text: 'Store student_id and student_name in STUDENT, and keep course_id and grade with the enrolment.' }
      ]
    },
    commonMistakes: [
      'Find candidate keys before judging normal forms.',
      'A table can be in 1NF and still have partial or transitive dependencies.',
      'Check lossless join and dependency preservation when decomposing tables.'
    ],
    quickSummary: 'Find the keys and dependencies first. 2NF removes partial key dependencies; BCNF requires every determinant to be a superkey.'
  },
  'IPv4 addressing, subnetting and routing': {
    overview: 'An IPv4 address has 32 bits and is split into a network prefix and a host part. A subnet mask or prefix length tells you where that split occurs, helping routers decide where to send packets.',
    keyPoints: [
      { lead: 'Prefix /n:', text: 'The first n bits identify the network; the remaining 32-n bits are for hosts.' },
      { lead: 'Addresses per subnet:', text: 'A subnet with h host bits has 2^h total addresses.' },
      { lead: 'Traditional usable hosts:', text: 'For most ordinary subnets, subtract the network and broadcast addresses.' },
      { lead: 'Longest prefix match:', text: 'A router chooses the matching route with the most specific, longest prefix.' }
    ],
    workedExample: {
      prompt: 'For a /26 subnet, find the number of total addresses and the usual number of usable host addresses.',
      steps: [
        { label: 'Find host bits:', text: '32 - 26 = 6 host bits.' },
        { label: 'Count all addresses:', text: '2^6 = 64 total addresses.' },
        { label: 'Exclude network and broadcast:', text: '64 - 2 = 62 usual usable host addresses.' }
      ]
    },
    commonMistakes: [
      'The prefix length counts network bits, not host bits.',
      'Do not forget the network and broadcast addresses when the question asks for usable hosts.',
      'Longest prefix match means the most specific route, not the route with the largest network address.'
    ],
    quickSummary: 'For /n, host bits = 32-n. Count addresses with 2 to the host-bit power, and use the most specific matching route.'
  }
};
