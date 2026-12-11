'use strict';

/**
 * GATE branch syllabi.
 *
 * Topic tuple: [name, difficulty, estHours, isHighWeightage, [subtopics]]
 * Weightages follow the published GATE paper structure; the seeder normalises each
 * branch to exactly 100 so feasibility maths stays honest.
 */
module.exports = {
  ECE: [
    {
      name: 'Engineering Mathematics',
      weightage: 13,
      topics: [
        ['Linear Algebra', 'easy', 6, 1, ['Matrix algebra', 'Eigenvalues and eigenvectors', 'Rank and systems of linear equations']],
        ['Calculus', 'medium', 5, 0, ['Limits, continuity and differentiability', 'Maxima and minima', 'Mean value theorems']],
        ['Differential Equations', 'medium', 6, 1, ['First order equations', 'Higher order linear equations', 'Partial differential equations']],
        ['Vector Analysis', 'medium', 4, 0, ['Gradient, divergence and curl', 'Vector integration theorems']],
        ['Complex Analysis', 'medium', 5, 0, ['Analytic functions', 'Cauchy integral theorem', 'Residue theorem']],
        ['Probability and Statistics', 'medium', 6, 1, ['Random variables and distributions', 'Mean, median, mode and standard deviation', 'Conditional probability and Bayes theorem']]
      ]
    },
    {
      name: 'Networks, Signals and Systems',
      weightage: 9,
      topics: [
        ['Network Solution Methods', 'medium', 6, 1, ['Node and mesh analysis', 'Superposition and source transformation']],
        ['Network Theorems', 'medium', 5, 1, ['Thevenin and Norton equivalents', 'Maximum power transfer', 'Reciprocity and substitution']],
        ['Continuous-Time Signals', 'easy', 4, 0, ['Signal operations and properties', 'Fourier series representation']],
        ['Discrete-Time Signals', 'easy', 4, 0, ['Sampling theorem', 'Aliasing and reconstruction']],
        ['LTI Systems', 'medium', 6, 1, ['Impulse response and convolution', 'Step response and stability']],
        ['Transforms', 'medium', 7, 1, ['Laplace transform', 'Fourier transform', 'z-transform and region of convergence']]
      ]
    },
    {
      name: 'Electronic Devices',
      weightage: 6,
      topics: [
        ['Energy Bands and Carrier Transport', 'easy', 4, 0, ['Intrinsic and extrinsic semiconductors', 'Drift and diffusion current']],
        ['PN Junction', 'medium', 4, 1, ['Diode equation', 'Junction capacitance', 'Breakdown mechanisms']],
        ['Bipolar Junction Transistor', 'medium', 5, 1, ['BJT operation and configurations', 'Ebers-Moll model', 'Early effect']],
        ['MOSFET', 'medium', 5, 1, ['MOS capacitor', 'Threshold voltage', 'I-V characteristics and channel length modulation']],
        ['Optoelectronic Devices', 'easy', 3, 0, ['LED and photodiode', 'Solar cell basics']]
      ]
    },
    {
      name: 'Analog Circuits',
      weightage: 9,
      topics: [
        ['Diode Circuits', 'easy', 4, 1, ['Clippers and clampers', 'Rectifiers and filters', 'Zener voltage regulators']],
        ['BJT and MOSFET Amplifiers', 'medium', 7, 1, ['Biasing schemes', 'Small signal models', 'Frequency response', 'Multistage amplifiers']],
        ['Feedback Amplifiers', 'medium', 5, 1, ['Negative feedback topologies', 'Stability and gain margin']],
        ['Operational Amplifier Circuits', 'medium', 6, 1, ['Ideal and practical op-amp', 'Linear applications', 'Non-linear applications']],
        ['Oscillators', 'medium', 4, 0, ['RC oscillators', 'LC oscillators', 'Crystal oscillators']]
      ]
    },
    {
      name: 'Digital Circuits',
      weightage: 8,
      topics: [
        ['Number Systems and Boolean Algebra', 'easy', 4, 1, ['Number systems and codes', 'Boolean algebra and K-maps']],
        ['Combinational Circuits', 'medium', 6, 1, ['Adders and subtractors', 'Multiplexers and decoders', 'Comparators']],
        ['Sequential Circuits', 'medium', 7, 1, ['Latches and flip-flops', 'Counters and registers', 'State machines']],
        ['Data Converters', 'medium', 4, 1, ['ADC architectures', 'DAC architectures', 'Resolution and errors']],
        ['Semiconductor Memories', 'easy', 3, 0, ['ROM and RAM types', 'Memory decoding']]
      ]
    },
    {
      name: 'Control Systems',
      weightage: 8,
      topics: [
        ['Basic Control System Components', 'easy', 3, 0, ['Open and closed loop systems', 'Servomechanisms']],
        ['LTI System Analysis', 'medium', 6, 1, ['Transfer function', 'Time response specifications', 'Steady state error']],
        ['Stability Analysis', 'medium', 6, 1, ['Routh-Hurwitz criterion', 'Root locus', 'Nyquist criterion', 'Bode plots']],
        ['Compensators and Controllers', 'medium', 5, 0, ['Lag and lead compensation', 'PID controllers', 'State space representation']]
      ]
    },
    {
      name: 'Communications',
      weightage: 10,
      topics: [
        ['Random Processes', 'medium', 5, 1, ['Random variables and PDFs', 'Stationary processes', 'Noise and SNR']],
        ['Analog Communications', 'medium', 6, 1, ['AM and FM modulation', 'Demodulation', 'Noise performance']],
        ['Information Theory', 'medium', 5, 1, ['Entropy and mutual information', 'Channel capacity', 'Source coding']],
        ['Digital Communications', 'medium', 7, 1, ['Sampling and quantisation', 'PCM and DPCM', 'Digital modulation schemes', 'Matched filter and BER']],
        ['Error Correcting Codes', 'medium', 5, 0, ['Linear block codes', 'Hamming codes', 'Cyclic and convolutional codes']]
      ]
    },
    {
      name: 'Electromagnetics',
      weightage: 11,
      topics: [
        ['Maxwell Equations', 'medium', 6, 1, ['Electrostatics and magnetostatics', 'Maxwell equations and boundary conditions', 'Wave equation']],
        ['Transmission Lines', 'medium', 6, 1, ['Characteristic impedance', 'Reflection coefficient and VSWR', 'Smith chart', 'Impedance matching']],
        ['Waveguides', 'medium', 5, 1, ['Rectangular waveguides', 'Cut-off frequency', 'Waveguide modes']],
        ['Antennas', 'medium', 6, 1, ['Dipole and monopole', 'Antenna arrays', 'Gain, directivity and radiation pattern']],
        ['EM Wave Propagation', 'easy', 4, 0, ['Ground and sky wave propagation', 'Ionospheric effects']]
      ]
    },
    {
      name: 'General Aptitude',
      weightage: 15,
      topics: [
        ['Verbal Aptitude', 'easy', 5, 1, ['Grammar and usage', 'Vocabulary', 'Reading comprehension']],
        ['Quantitative Aptitude', 'easy', 6, 1, ['Ratios, percentages and averages', 'Data interpretation', 'Numerical reasoning']],
        ['Analytical Aptitude', 'easy', 5, 1, ['Logical deduction', 'Pattern completion', 'Number series']],
        ['Spatial Aptitude', 'easy', 4, 0, ['Transformations', 'Paper folding and cutting', 'Assembling and grouping']]
      ]
    }
  ],

  CSE: [
    {
      name: 'Engineering Mathematics',
      weightage: 13,
      topics: [
        ['Linear Algebra', 'easy', 6, 1, ['Matrix algebra', 'Eigenvalues and eigenvectors', 'Determinants and rank']],
        ['Calculus', 'medium', 5, 0, ['Limits and continuity', 'Maxima and minima', 'Mean value theorems']],
        ['Differential Equations', 'medium', 5, 1, ['First order equations', 'Higher order linear equations']],
        ['Complex Analysis', 'medium', 4, 0, ['Analytic functions', 'Residue theorem']],
        ['Probability and Statistics', 'medium', 6, 1, ['Random variables and distributions', 'Uniform, normal and exponential distributions', 'Conditional probability']]
      ]
    },
    {
      name: 'Digital Logic',
      weightage: 6,
      topics: [
        ['Number Representation', 'easy', 3, 1, ['Binary, octal and hexadecimal', 'Signed and unsigned numbers', 'Floating point representation']],
        ['Combinational Circuits', 'medium', 5, 1, ['Adders and multiplexers', 'Boolean function minimisation', 'Decoders']],
        ['Sequential Circuits', 'medium', 5, 1, ['Flip-flops', 'Counters and shift registers', 'State machines']],
        ['Fixed and Floating Point Arithmetic', 'medium', 3, 0, ['Binary arithmetic', 'Overflow and rounding']]
      ]
    },
    {
      name: 'Computer Organization and Architecture',
      weightage: 8,
      topics: [
        ['Machine Instructions and Addressing Modes', 'medium', 5, 1, ['Instruction formats', 'Addressing modes', 'ALU and control unit design']],
        ['Instruction Pipelining', 'medium', 5, 1, ['Pipeline hazards', 'Speedup and efficiency']],
        ['Memory Hierarchy', 'medium', 6, 1, ['Cache organisation', 'Cache replacement policies', 'Main memory and secondary storage']],
        ['I/O Interface', 'easy', 4, 0, ['Interrupts and DMA', 'I/O addressing']]
      ]
    },
    {
      name: 'Programming and Data Structures',
      weightage: 10,
      topics: [
        ['Programming in C', 'easy', 6, 1, ['Pointers and references', 'Structures and unions', 'Recursion']],
        ['Arrays and Stacks', 'easy', 5, 1, ['Array operations', 'Stack applications', 'Expression evaluation']],
        ['Queues and Linked Lists', 'easy', 5, 1, ['Singly and doubly linked lists', 'Circular queues', 'Deques']],
        ['Trees and Binary Search Trees', 'medium', 6, 1, ['Tree traversals', 'Binary search trees', 'Heaps']],
        ['Hashing', 'medium', 4, 0, ['Hash functions', 'Collision resolution']]
      ]
    },
    {
      name: 'Algorithms',
      weightage: 8,
      topics: [
        ['Searching and Sorting', 'easy', 5, 1, ['Comparison sorting', 'Quickselect and median', 'Stability and complexity']],
        ['Divide and Conquer', 'medium', 5, 1, ['Merge sort and quicksort analysis', 'Master theorem']],
        ['Greedy Algorithms', 'medium', 4, 1, ['Interval scheduling', 'Huffman coding', 'Minimum spanning trees']],
        ['Dynamic Programming', 'hard', 6, 1, ['Optimal substructure', 'Longest common subsequence', 'Knapsack']],
        ['Graph Algorithms', 'medium', 6, 1, ['BFS and DFS', 'Shortest paths', 'Topological sort']],
        ['Complexity Analysis', 'medium', 4, 0, ['Asymptotic notation', 'P and NP classes']]
      ]
    },
    {
      name: 'Theory of Computation',
      weightage: 7,
      topics: [
        ['Regular Expressions and Finite Automata', 'medium', 5, 1, ['DFA and NFA', 'Minimisation', 'Pumping lemma']],
        ['Context-Free Grammars', 'medium', 4, 1, ['Derivations and ambiguity', 'Normal forms']],
        ['Pushdown Automata', 'medium', 4, 0, ['Deterministic and non-deterministic PDA', 'CFL properties']],
        ['Turing Machines', 'medium', 4, 1, ['Church-Turing thesis', 'Decidability']],
        ['Undecidability', 'hard', 3, 0, ['Halting problem', 'Reductions']]
      ]
    },
    {
      name: 'Compiler Design',
      weightage: 4,
      topics: [
        ['Lexical Analysis', 'easy', 3, 1, ['Tokens and patterns', 'Finite automata based scanners']],
        ['Parsing', 'medium', 5, 1, ['Top-down parsing', 'Bottom-up parsing', 'LL and LR parsers']],
        ['Syntax-Directed Translation', 'medium', 3, 0, ['Attribute grammars', 'Intermediate code generation']],
        ['Runtime Environments', 'medium', 3, 0, ['Activation records', 'Storage allocation', 'Parameter passing']]
      ]
    },
    {
      name: 'Operating System',
      weightage: 8,
      topics: [
        ['Processes and Threads', 'easy', 4, 1, ['Process states', 'Context switching', 'Threads and concurrency']],
        ['CPU Scheduling', 'medium', 4, 1, ['Scheduling algorithms', 'Average waiting time', 'Preemption']],
        ['Synchronisation and Deadlock', 'medium', 5, 1, ['Semaphores and mutex', 'Classical problems', 'Deadlock detection and avoidance']],
        ['Memory Management', 'medium', 5, 1, ['Paging and segmentation', 'Virtual memory', 'Page replacement policies']],
        ['File Systems', 'easy', 4, 0, ['Directory structures', 'Allocation methods', 'Disk scheduling']]
      ]
    },
    {
      name: 'Databases',
      weightage: 7,
      topics: [
        ['ER Model and Relational Model', 'easy', 4, 1, ['Entities and relationships', 'Keys and constraints', 'Relational algebra']],
        ['SQL', 'easy', 5, 1, ['Joins and subqueries', 'Aggregate functions', 'Views and triggers']],
        ['Normalisation', 'medium', 4, 1, ['Functional dependencies', '1NF to BCNF', 'Decomposition']],
        ['Transactions and Concurrency', 'medium', 5, 1, ['ACID properties', 'Serialisability', 'Locking protocols']],
        ['Indexing', 'medium', 3, 0, ['B and B+ trees', 'Hashing based indexing']]
      ]
    },
    {
      name: 'Computer Networks',
      weightage: 8,
      topics: [
        ['Layering and Data Link Layer', 'easy', 4, 1, ['OSI and TCP/IP models', 'Error detection', 'Flow control']],
        ['MAC and Ethernet', 'medium', 4, 1, ['CSMA/CD and CSMA/CA', 'Ethernet framing', 'Switching']],
        ['IP Addressing and Routing', 'medium', 6, 1, ['IPv4 and IPv6', 'Subnetting', 'Routing algorithms']],
        ['Transport Layer', 'medium', 5, 1, ['TCP congestion control', 'UDP', 'Connection management']],
        ['Application Layer', 'easy', 3, 0, ['DNS, HTTP and SMTP', 'DHCP']]
      ]
    },
    {
      name: 'General Aptitude',
      weightage: 15,
      topics: [
        ['Verbal Aptitude', 'easy', 5, 1, ['Grammar and usage', 'Vocabulary', 'Reading comprehension']],
        ['Quantitative Aptitude', 'easy', 6, 1, ['Ratios, percentages and averages', 'Data interpretation', 'Numerical reasoning']],
        ['Analytical Aptitude', 'easy', 5, 1, ['Logical deduction', 'Pattern completion', 'Number series']],
        ['Spatial Aptitude', 'easy', 4, 0, ['Transformations', 'Paper folding and cutting', 'Assembling and grouping']]
      ]
    }
  ],

  EEE: [
    {
      name: 'Engineering Mathematics',
      weightage: 13,
      topics: [
        ['Linear Algebra', 'easy', 5, 1, ['Matrix algebra', 'Eigenvalues and eigenvectors']],
        ['Calculus', 'medium', 5, 0, ['Limits and continuity', 'Maxima and minima']],
        ['Differential Equations', 'medium', 5, 1, ['First order equations', 'Higher order linear equations']],
        ['Probability and Statistics', 'medium', 5, 1, ['Random variables', 'Distributions and expectation']],
        ['Numerical Methods', 'easy', 3, 0, ['Root finding', 'Numerical integration']]
      ]
    },
    {
      name: 'Electric Circuits',
      weightage: 8,
      topics: [
        ['Network Analysis', 'medium', 6, 1, ['Node and mesh analysis', 'Network theorems']],
        ['Transient and Steady State Response', 'medium', 5, 1, ['RL, RC and RLC transients', 'Sinusoidal steady state']],
        ['Three Phase Circuits', 'medium', 4, 1, ['Balanced and unbalanced loads', 'Power measurement']]
      ]
    },
    {
      name: 'Electromagnetic Fields',
      weightage: 7,
      topics: [
        ['Electrostatics and Magnetostatics', 'medium', 5, 1, ['Gauss law', 'Biot-Savart and Ampere law']],
        ['Maxwell Equations', 'medium', 5, 1, ['Differential and integral forms', 'Boundary conditions']],
        ['Transmission Lines and Waves', 'medium', 5, 0, ['Characteristic impedance', 'Wave propagation']]
      ]
    },
    {
      name: 'Signals and Systems',
      weightage: 9,
      topics: [
        ['Continuous and Discrete Signals', 'easy', 4, 1, ['Signal operations', 'Sampling theorem']],
        ['LTI Systems and Convolution', 'medium', 5, 1, ['Impulse response', 'Convolution and stability']],
        ['Transforms', 'medium', 6, 1, ['Laplace transform', 'Fourier transform', 'z-transform']]
      ]
    },
    {
      name: 'Electrical Machines',
      weightage: 10,
      topics: [
        ['Transformers', 'medium', 6, 1, ['Equivalent circuit', 'Losses and efficiency', 'Three phase transformers']],
        ['DC Machines', 'medium', 6, 1, ['Armature reaction', 'Speed control', 'Characteristics']],
        ['Induction Machines', 'medium', 7, 1, ['Torque-slip characteristics', 'Starting methods', 'Single phase induction motors']],
        ['Synchronous Machines', 'medium', 7, 1, ['EMF equation', 'Voltage regulation', 'Parallel operation']]
      ]
    },
    {
      name: 'Power Systems',
      weightage: 10,
      topics: [
        ['Transmission Line Parameters', 'medium', 6, 1, ['Inductance and capacitance', 'Performance of short and medium lines']],
        ['Load Flow and Stability', 'hard', 6, 1, ['Bus classification', 'Gauss-Seidel and Newton-Raphson', 'Transient stability']],
        ['Fault Analysis and Protection', 'medium', 6, 1, ['Symmetrical components', 'Relays and circuit breakers']],
        ['Power System Economics', 'easy', 3, 0, ['Load curves', 'Tariffs']]
      ]
    },
    {
      name: 'Control Systems',
      weightage: 8,
      topics: [
        ['System Modelling', 'medium', 5, 1, ['Transfer functions', 'Block diagram reduction']],
        ['Time and Frequency Response', 'medium', 6, 1, ['Time response specifications', 'Bode and Nyquist plots']],
        ['Stability and Compensation', 'medium', 5, 1, ['Routh-Hurwitz', 'Root locus', 'Compensator design']]
      ]
    },
    {
      name: 'Electrical and Electronic Measurements',
      weightage: 5,
      topics: [
        ['Measurement Fundamentals', 'easy', 4, 1, ['Errors and calibration', 'Bridge circuits']],
        ['Meters and Instruments', 'easy', 4, 0, ['Analog and digital meters', 'Oscilloscopes', 'Power and energy measurement']]
      ]
    },
    {
      name: 'Analog and Digital Electronics',
      weightage: 10,
      topics: [
        ['Diodes and Transistors', 'medium', 6, 1, ['Diode circuits', 'BJT and MOSFET amplifiers']],
        ['Operational Amplifiers', 'medium', 5, 1, ['Linear applications', 'Filters and oscillators']],
        ['Digital Circuits', 'medium', 6, 1, ['Combinational logic', 'Sequential logic', 'Data converters']]
      ]
    },
    {
      name: 'Power Electronics',
      weightage: 8,
      topics: [
        ['Power Semiconductor Devices', 'medium', 5, 1, ['Thyristors', 'MOSFET and IGBT characteristics']],
        ['Converters', 'medium', 7, 1, ['Rectifiers', 'Choppers', 'Inverters']],
        ['AC and DC Drives', 'medium', 4, 0, ['Speed control of DC motors', 'Induction motor drives']]
      ]
    },
    {
      name: 'General Aptitude',
      weightage: 15,
      topics: [
        ['Verbal Aptitude', 'easy', 5, 1, ['Grammar and usage', 'Vocabulary', 'Reading comprehension']],
        ['Quantitative Aptitude', 'easy', 6, 1, ['Ratios, percentages and averages', 'Data interpretation']],
        ['Analytical Aptitude', 'easy', 5, 1, ['Logical deduction', 'Number series']],
        ['Spatial Aptitude', 'easy', 4, 0, ['Transformations', 'Paper folding and cutting']]
      ]
    }
  ],

  ME: [
    {
      name: 'Engineering Mathematics',
      weightage: 13,
      topics: [
        ['Linear Algebra', 'easy', 5, 1, ['Matrix algebra', 'Eigenvalues and eigenvectors']],
        ['Calculus', 'medium', 5, 1, ['Maxima and minima', 'Partial derivatives']],
        ['Differential Equations', 'medium', 5, 1, ['First order equations', 'Higher order linear equations']],
        ['Probability and Statistics', 'medium', 5, 0, ['Random variables', 'Distributions']],
        ['Numerical Methods', 'easy', 3, 0, ['Root finding', 'Numerical integration']]
      ]
    },
    {
      name: 'Engineering Mechanics',
      weightage: 6,
      topics: [
        ['Statics', 'easy', 5, 1, ['Free body diagrams', 'Trusses and frames', 'Friction']],
        ['Dynamics', 'medium', 5, 1, ['Kinematics and kinetics', 'Work-energy and impulse-momentum']]
      ]
    },
    {
      name: 'Strength of Materials',
      weightage: 8,
      topics: [
        ['Stress and Strain', 'easy', 5, 1, ['Elastic constants', 'Mohr circle', 'Thermal stresses']],
        ['Bending and Shear', 'medium', 6, 1, ['Shear force and bending moment diagrams', 'Bending stress', 'Shear stress distribution']],
        ['Torsion and Columns', 'medium', 5, 1, ['Torsion of shafts', 'Euler buckling']]
      ]
    },
    {
      name: 'Theory of Machines',
      weightage: 8,
      topics: [
        ['Kinematics of Mechanisms', 'medium', 6, 1, ['Four bar and slider crank', 'Velocity and acceleration analysis']],
        ['Gears and Gear Trains', 'medium', 5, 1, ['Gear terminology', 'Epicyclic gear trains']],
        ['Cams and Governors', 'medium', 4, 0, ['Cam profiles', 'Governor types', 'Balancing']]
      ]
    },
    {
      name: 'Vibrations',
      weightage: 4,
      topics: [
        ['Free and Forced Vibration', 'medium', 5, 1, ['Single degree freedom systems', 'Damping', 'Resonance']],
        ['Multi Degree Systems', 'hard', 3, 0, ['Mode shapes', 'Vibration isolation']]
      ]
    },
    {
      name: 'Fluid Mechanics',
      weightage: 9,
      topics: [
        ['Fluid Properties and Statics', 'easy', 4, 1, ['Pressure measurement', 'Buoyancy and stability']],
        ['Fluid Kinematics and Dynamics', 'medium', 6, 1, ['Bernoulli equation', 'Momentum equation', 'Flow through pipes']],
        ['Laminar and Turbulent Flow', 'medium', 5, 1, ['Reynolds number', 'Boundary layer', 'Friction factor']],
        ['Turbomachinery', 'medium', 5, 0, ['Pumps', 'Turbines', 'Specific speed']]
      ]
    },
    {
      name: 'Thermodynamics',
      weightage: 9,
      topics: [
        ['Laws of Thermodynamics', 'medium', 6, 1, ['First law', 'Second law and entropy']],
        ['Properties and Processes', 'medium', 5, 1, ['Ideal gas relations', 'Steam properties']],
        ['Power and Refrigeration Cycles', 'medium', 6, 1, ['Rankine cycle', 'Brayton cycle', 'Vapour compression refrigeration']]
      ]
    },
    {
      name: 'Heat Transfer',
      weightage: 8,
      topics: [
        ['Conduction', 'medium', 5, 1, ['Fourier law', 'Fins', 'Transient conduction']],
        ['Convection', 'medium', 5, 1, ['Forced and free convection', 'Dimensionless numbers']],
        ['Radiation and Heat Exchangers', 'medium', 5, 1, ['Stefan-Boltzmann law', 'LMTD and effectiveness']]
      ]
    },
    {
      name: 'Manufacturing Engineering',
      weightage: 10,
      topics: [
        ['Machining', 'medium', 6, 1, ['Tool geometry', 'Cutting forces and tool life']],
        ['Casting and Forming', 'medium', 5, 1, ['Sand casting', 'Rolling and forging', 'Sheet metal operations']],
        ['Welding and Joining', 'medium', 4, 1, ['Arc and resistance welding', 'Weld defects']],
        ['Metrology and CNC', 'easy', 4, 0, ['Limits and fits', 'G and M codes']]
      ]
    },
    {
      name: 'Materials Science and Machine Design',
      weightage: 8,
      topics: [
        ['Material Properties and Testing', 'easy', 5, 1, ['Phase diagrams', 'Heat treatment', 'Hardness and fatigue testing']],
        ['Design for Static and Dynamic Loading', 'medium', 6, 1, ['Stress concentration', 'Fatigue failure criteria']],
        ['Bearings, Shafts and Fasteners', 'medium', 4, 0, ['Rolling and sliding bearings', 'Shaft design', 'Bolted and welded joints']]
      ]
    },
    {
      name: 'Industrial Engineering',
      weightage: 5,
      topics: [
        ['Operations Research', 'medium', 5, 1, ['Linear programming', 'Queuing theory']],
        ['Production Planning and Inventory', 'easy', 4, 0, ['EOQ models', 'Forecasting', 'PERT and CPM']]
      ]
    },
    {
      name: 'General Aptitude',
      weightage: 15,
      topics: [
        ['Verbal Aptitude', 'easy', 5, 1, ['Grammar and usage', 'Vocabulary', 'Reading comprehension']],
        ['Quantitative Aptitude', 'easy', 6, 1, ['Ratios, percentages and averages', 'Data interpretation']],
        ['Analytical Aptitude', 'easy', 5, 1, ['Logical deduction', 'Number series']],
        ['Spatial Aptitude', 'easy', 4, 0, ['Transformations', 'Paper folding and cutting']]
      ]
    }
  ],

  CE: [
    {
      name: 'Engineering Mathematics',
      weightage: 13,
      topics: [
        ['Linear Algebra', 'easy', 5, 1, ['Matrix algebra', 'Eigenvalues and eigenvectors']],
        ['Calculus', 'medium', 5, 0, ['Maxima and minima', 'Partial derivatives']],
        ['Differential Equations', 'medium', 5, 1, ['First order equations', 'Higher order linear equations']],
        ['Probability and Statistics', 'medium', 5, 1, ['Random variables', 'Distributions']],
        ['Numerical Methods', 'easy', 3, 0, ['Root finding', 'Numerical integration']]
      ]
    },
    {
      name: 'Structural Engineering',
      weightage: 13,
      topics: [
        ['Structural Analysis', 'medium', 6, 1, ['Determinacy and stability', 'Slope deflection and moment distribution', 'Influence lines']],
        ['Concrete Structures', 'medium', 6, 1, ['Limit state design', 'Beams and slabs', 'Columns and footings']],
        ['Steel Structures', 'medium', 5, 1, ['Connections', 'Tension and compression members', 'Beams and plate girders']],
        ['Construction Materials', 'easy', 4, 0, ['Concrete mix design', 'Steel and masonry properties']]
      ]
    },
    {
      name: 'Geotechnical Engineering',
      weightage: 10,
      topics: [
        ['Soil Properties and Classification', 'easy', 5, 1, ['Index properties', 'Classification systems', 'Compaction']],
        ['Seepage and Effective Stress', 'medium', 5, 1, ['Darcy law', 'Flow nets', 'Consolidation']],
        ['Shear Strength and Foundations', 'medium', 6, 1, ['Mohr-Coulomb envelope', 'Bearing capacity', 'Pile foundations']]
      ]
    },
    {
      name: 'Water Resources Engineering',
      weightage: 8,
      topics: [
        ['Fluid Mechanics and Hydraulics', 'medium', 6, 1, ['Flow through pipes', 'Open channel flow', 'Hydraulic jump']],
        ['Hydrology', 'medium', 5, 1, ['Precipitation and runoff', 'Unit hydrograph', 'Flood estimation']],
        ['Irrigation', 'easy', 3, 0, ['Duty and delta', 'Canal design']]
      ]
    },
    {
      name: 'Environmental Engineering',
      weightage: 8,
      topics: [
        ['Water Supply', 'easy', 5, 1, ['Water demand', 'Treatment processes', 'Distribution systems']],
        ['Wastewater Treatment', 'medium', 5, 1, ['BOD and COD', 'Activated sludge', 'Septic systems']],
        ['Air and Solid Waste', 'easy', 3, 0, ['Air quality standards', 'Solid waste management']]
      ]
    },
    {
      name: 'Transportation Engineering',
      weightage: 7,
      topics: [
        ['Highway Planning and Design', 'medium', 5, 1, ['Geometric design', 'Pavement materials', 'CBR method']],
        ['Traffic Engineering', 'easy', 4, 1, ['Traffic volume studies', 'Signal design']],
        ['Railway and Airport Basics', 'easy', 3, 0, ['Points and crossings', 'Runway orientation']]
      ]
    },
    {
      name: 'Geomatics Engineering',
      weightage: 6,
      topics: [
        ['Surveying', 'easy', 5, 1, ['Levelling', 'Theodolite and traversing', 'Curves']],
        ['Modern Surveying', 'easy', 3, 0, ['Total station', 'GPS and remote sensing basics']]
      ]
    },
    {
      name: 'Construction Materials and Management',
      weightage: 10,
      topics: [
        ['Construction Planning', 'easy', 4, 1, ['PERT and CPM', 'Resource levelling']],
        ['Costing and Contracts', 'medium', 4, 1, ['Estimation', 'Rate analysis', 'Contract types']],
        ['Safety and Quality', 'easy', 3, 0, ['Safety practices', 'Quality control']]
      ]
    },
    {
      name: 'General Aptitude',
      weightage: 15,
      topics: [
        ['Verbal Aptitude', 'easy', 5, 1, ['Grammar and usage', 'Vocabulary', 'Reading comprehension']],
        ['Quantitative Aptitude', 'easy', 6, 1, ['Ratios, percentages and averages', 'Data interpretation']],
        ['Analytical Aptitude', 'easy', 5, 1, ['Logical deduction', 'Number series']],
        ['Spatial Aptitude', 'easy', 4, 0, ['Transformations', 'Paper folding and cutting']]
      ]
    }
  ]
};
