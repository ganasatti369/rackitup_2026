'use strict';
const bcrypt = require('bcryptjs');
const db = require('../db');
const env = require('../config/env');
const { notePlainText } = require('../utils/note-content');

function revisionContent(subjectId, product) {
  const rows = db.prepare(
    `SELECT t.name AS topic_name, n.title, n.summary, n.body AS content, 'note' AS content_type
       FROM notes n JOIN topics t ON t.id = n.topic_id
      WHERE t.subject_id = ? AND n.is_verified = 1
      UNION ALL
     SELECT t.name AS topic_name, f.title, '' AS summary, f.latex || ' ' || f.note AS content,
            'formula' AS content_type
       FROM formulas f JOIN topics t ON t.id = f.topic_id
      WHERE t.subject_id = ? AND f.is_verified = 1`
  ).all(subjectId, subjectId);
  const sections = rows.map((row) =>
    `${row.topic_name} - ${row.title}\n${row.content_type === 'note'
      ? notePlainText(row.content, row.summary)
      : row.content || ''}`
  );
  return sections.length
    ? sections.join('\n\n')
    : `${product.description}\n\n${product.preview_snippet}`;
}

const ADMIN = {
  email: 'admin@exampath.app',
  password: env.adminInitialPassword
};

const REFERENCE_BOOKS = [
  {
    title: 'Higher Engineering Mathematics',
    author: 'B.S. Grewal',
    edition: '44th edition (2023)',
    isbn: '9788196024512',
    price: 1295,
    branches: [],
    description: 'A broad engineering mathematics reference covering linear algebra, calculus, differential equations, transforms, probability, and numerical methods.',
    referenceUrl: 'https://openlibrary.org/isbn/9788196024512'
  },
  {
    title: 'Signals and Systems',
    author: 'Alan V. Oppenheim and Alan S. Willsky',
    edition: '2nd edition',
    isbn: '9780138147570',
    price: 899,
    branches: ['ECE'],
    description: 'A standard text for continuous- and discrete-time signals, system properties, convolution, Fourier analysis, and Laplace transforms.',
    referenceUrl: 'https://openlibrary.org/isbn/9780138147570'
  },
  {
    title: 'Digital Design',
    author: 'M. Morris Mano and Michael D. Ciletti',
    edition: '6th edition, Global Edition',
    isbn: '9781292231167',
    price: 999,
    branches: ['ECE', 'CSE'],
    description: 'A foundational digital logic reference covering Boolean algebra, combinational circuits, sequential circuits, and computer design.',
    referenceUrl: 'https://openlibrary.org/isbn/9781292231167'
  },
  {
    title: 'Communication Systems',
    author: 'Simon Haykin',
    edition: '4th edition',
    isbn: '9780471697909',
    price: 1099,
    branches: ['ECE'],
    description: 'A core reference for analog and digital modulation, noise, information theory, and communication-system performance.',
    referenceUrl: 'https://openlibrary.org/isbn/9780471697909'
  },
  {
    title: 'Fundamentals of Electric Circuits',
    author: 'Charles K. Alexander and Matthew N. O. Sadiku',
    edition: '7th edition',
    isbn: '9781260226409',
    price: 1099,
    branches: ['ECE', 'EEE'],
    description: 'A clear circuit-analysis reference covering resistive networks, network theorems, transient response, and AC analysis.',
    referenceUrl: 'https://openlibrary.org/isbn/9781260226409'
  },
  {
    title: 'Microelectronic Circuits',
    author: 'Adel S. Sedra and Kenneth C. Smith',
    edition: '8th edition',
    isbn: '9780190853464',
    price: 1399,
    branches: ['ECE'],
    description: 'A detailed introduction to semiconductor devices, amplifier circuits, operational amplifiers, and analog integrated circuits.',
    referenceUrl: 'https://openlibrary.org/isbn/9780190853464'
  },
  {
    title: 'Introduction to Algorithms (CLRS)',
    author: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, and Clifford Stein',
    edition: '4th edition',
    isbn: '9780262046305',
    price: 1499,
    branches: ['CSE'],
    description: 'A comprehensive algorithms reference covering analysis, data structures, graph algorithms, dynamic programming, and computational complexity.',
    referenceUrl: 'https://openlibrary.org/isbn/9780262046305'
  },
  {
    title: 'Operating System Concepts',
    author: 'Abraham Silberschatz, Peter B. Galvin, and Greg Gagne',
    edition: '10th edition',
    isbn: '9781119800361',
    price: 1199,
    branches: ['CSE'],
    description: 'A standard reference for processes, threads, scheduling, synchronization, memory management, file systems, and protection.',
    referenceUrl: 'https://openlibrary.org/isbn/9781119800361'
  },
  {
    title: 'GATE ECE & CSE 35 Years Solved Papers',
    author: 'Made Easy / ACE Academy',
    edition: '35-year previous-paper collection',
    isbn: '',
    price: 899,
    branches: [],
    description: 'A previous-year question collection for GATE Electronics and Communication Engineering and Computer Science, intended for timed practice and topic-wise review.',
    referenceUrl: 'https://openlibrary.org/search?q=GATE+ECE+CSE+35+years+solved+papers'
  }
];

function seedReferenceBooks(examId) {
  const branches = db.prepare('SELECT id, code FROM exam_branches WHERE exam_id = ?').all(examId);
  const existing = db.prepare('SELECT id FROM store_products WHERE external_url = ? AND branch_id IS ?');
  const insert = db.prepare(
    `INSERT INTO store_products
       (product_type, subject_id, exam_id, branch_id, title, author, edition, isbn,
        external_url, description, cover_image, price_inr, preview_snippet)
     VALUES ('physical_book', NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  let inserted = 0;
  for (const book of REFERENCE_BOOKS) {
    const branchIds = book.branches.length
      ? branches.filter((branch) => book.branches.includes(branch.code)).map((branch) => branch.id)
      : [null];
    for (const branchId of branchIds) {
      if (existing.get(book.referenceUrl, branchId)) continue;
      const coverImage = book.isbn
        ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`
        : '/images/book-cover-placeholder.svg';
      const isbnLabel = book.isbn ? ` ISBN ${book.isbn}.` : '';
      insert.run(
        examId,
        branchId,
        book.title,
        book.author,
        book.edition,
        book.isbn,
        book.referenceUrl,
        book.description,
        coverImage,
        book.price,
        `Edition: ${book.edition}.${isbnLabel} Reference details and availability are maintained by Open Library or the publisher.`
      );
      inserted += 1;
    }
  }
  return inserted;
}

function seedPhase3() {
  const admin = db.prepare('SELECT id FROM admin_users WHERE email = ?').get(ADMIN.email);
  if (!admin) {
    if (!ADMIN.password) {
      throw new Error('Set ADMIN_INITIAL_PASSWORD before seeding the default admin.');
    }
    db.prepare(
      `INSERT INTO admin_users (email, password_hash, role)
       VALUES (?, ?, 'admin')`
    ).run(ADMIN.email, bcrypt.hashSync(ADMIN.password, 12));
  }

  const existingProducts = db.prepare('SELECT COUNT(*) AS count FROM store_products').get().count;
  const exam = db.prepare("SELECT id FROM exams WHERE slug = 'gate'").get();
  const referenceBooks = exam ? seedReferenceBooks(exam.id) : 0;
  if (existingProducts > 0) {
    const digitalProducts = db.prepare(
      `SELECT id, subject_id, title, description, preview_snippet, download_content
         FROM store_products WHERE product_type = 'digital_pdf'`
    ).all();
    digitalProducts.forEach((product) => {
      if (!product.download_content && product.subject_id) {
        db.prepare('UPDATE store_products SET download_content = ? WHERE id = ?')
          .run(revisionContent(product.subject_id, product), product.id);
      }
    });
    return { adminEmail: ADMIN.email, products: referenceBooks };
  }

  const branch = exam && db.prepare(
    "SELECT id FROM exam_branches WHERE exam_id = ? AND code = 'ECE'"
  ).get(exam.id);
  if (!exam || !branch) return { adminEmail: ADMIN.email, products: referenceBooks };

  const subject = db.prepare(
    'SELECT id, name FROM subjects WHERE branch_id = ? ORDER BY order_index, id LIMIT 1'
  ).get(branch.id);

  const insertProduct = db.prepare(
    `INSERT INTO store_products
       (product_type, subject_id, exam_id, branch_id, title, author, description,
         cover_image, price_inr, preview_snippet, download_content, download_path)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insertProduct.run(
    'physical_book',
    null,
    exam.id,
    branch.id,
    'GATE ECE Core Concepts',
    'ExamPath Editorial Team',
    'A structured print companion for core GATE ECE topics. Physical delivery is available in India.',
    '',
    499,
    'A focused chapter-by-chapter review companion for exam preparation.',
    '',
    ''
  );
  if (subject) {
    const product = {
      description: 'A concise digital revision resource with key concepts and a printable checklist.',
      preview_snippet: `Preview: a concise ${subject.name} revision outline, core definitions, and a final-week checklist.`
    };
    insertProduct.run(
      'digital_pdf',
      subject.id,
      exam.id,
      branch.id,
      `${subject.name} Revision Pack`,
      'ExamPath Editorial Team',
      'A concise digital revision resource with key concepts and a printable checklist.',
      '',
      79,
      product.preview_snippet,
      revisionContent(subject.id, product),
      ''
    );
  }
  return { adminEmail: ADMIN.email, products: referenceBooks + (subject ? 2 : 1) };
}

module.exports = { seedPhase3, ADMIN, REFERENCE_BOOKS };
