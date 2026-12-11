'use strict';
const fs = require('node:fs');
const path = require('node:path');
const db = require('../db');
const packageService = require('./package-service');

const STORE_FILES = path.resolve(__dirname, '..', 'data', 'store-files');
const OPEN_LIBRARY_API = 'https://openlibrary.org/search.json?q=GATE+engineering&limit=12';
const OPEN_LIBRARY_CACHE_MS = 30 * 60 * 1000;
const BOOK_COVER_PLACEHOLDER = '/images/book-cover-placeholder.svg';

let openLibraryCache = { items: [], expiresAt: 0 };
let openLibraryRequest = null;

function listProducts({ examId, branchId }) {
  return db.prepare(
    `SELECT p.*, s.name AS subject_name
       FROM store_products p
  LEFT JOIN subjects s ON s.id = p.subject_id
      WHERE p.is_active = 1
        AND (p.exam_id IS NULL OR p.exam_id = ?)
        AND (p.branch_id IS NULL OR p.branch_id = ?)
      ORDER BY CASE WHEN p.branch_id = ? THEN 0 WHEN p.exam_id = ? THEN 1 ELSE 2 END,
               p.product_type, p.id`
  ).all(examId || -1, branchId || -1, branchId || -1, examId || -1);
}

function plainText(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&mdash;/gi, '-')
    .replace(/&ndash;/gi, '-')
    .replace(/&rsquo;|&lsquo;/gi, "'")
    .replace(/&rdquo;|&ldquo;/gi, '"')
    .replace(/&#(\d+);/g, (match, code) => {
      const point = Number(code);
      return Number.isInteger(point) && point >= 0 && point <= 0x10ffff
        ? String.fromCodePoint(point)
        : ' ';
    })
    .replace(/&#x([0-9a-f]+);/gi, (match, code) => {
      const point = parseInt(code, 16);
      return Number.isInteger(point) && point >= 0 && point <= 0x10ffff
        ? String.fromCodePoint(point)
        : ' ';
    })
    .replace(/\s+/g, ' ')
    .trim();
}

function estimatedBookPrice(pageCount) {
  const pages = Number(pageCount);
  const estimate = Number.isSafeInteger(pages) && pages > 0
    ? 199 + pages * 0.9
    : 399;
  return Math.min(1499, Math.max(249, Math.round(estimate / 50) * 50));
}

function openLibraryUrl(key) {
  const cleanKey = String(key || '').replace(/^\/+/, '');
  if (!/^works\/OL\d+W$/.test(cleanKey)) return 'https://openlibrary.org/search?q=GATE+engineering';
  return `https://openlibrary.org/${cleanKey}`;
}

function normalizeOpenLibraryBook(item) {
  if (!item || typeof item.title !== 'string' || !item.title.trim()) return null;

  const pageCount = Number.isSafeInteger(Number(item.number_of_pages_median)) &&
    Number(item.number_of_pages_median) > 0
    ? Number(item.number_of_pages_median)
    : null;
  const isbn = Array.isArray(item.isbn)
    ? item.isbn.find((value) => /^(?:\d{10}|\d{13})$/.test(String(value)))
    : null;
  const coverImage = isbn
    ? `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(isbn)}-L.jpg`
    : Number.isSafeInteger(Number(item.cover_i)) && Number(item.cover_i) > 0
      ? `https://covers.openlibrary.org/b/id/${Number(item.cover_i)}-L.jpg`
      : BOOK_COVER_PLACEHOLDER;
  const title = plainText(item.title).slice(0, 180);

  return {
    id: `open-library-${String(item.key || title).replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 120)}`,
    source: 'open_library',
    product_type: 'external_book',
    title,
    author: Array.isArray(item.author_name) && item.author_name.length
      ? item.author_name.map(plainText).filter(Boolean).join(', ').slice(0, 240)
      : 'Author not listed',
    publisher: Array.isArray(item.publisher) && item.publisher.length
      ? plainText(item.publisher[0]).slice(0, 120)
      : '',
    edition: Array.isArray(item.edition_key) ? `${item.edition_key.length} listed edition(s)` : '',
    page_count: pageCount,
    description: 'Open Library catalog record for a GATE preparation reference. Check the listing for edition and availability details.',
    cover_image: coverImage,
    price_inr: estimatedBookPrice(pageCount),
    price_is_estimate: true,
    external_url: openLibraryUrl(item.key)
  };
}

async function fetchOpenLibraryBooks() {
  if (Date.now() < openLibraryCache.expiresAt) return openLibraryCache.items;
  if (openLibraryRequest) return openLibraryRequest;

  openLibraryRequest = (async () => {
    try {
      const response = await fetch(OPEN_LIBRARY_API, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'ExamPath-StudentApp/1.0'
        },
        signal: AbortSignal.timeout(8000)
      });
      if (!response.ok) throw new Error(`Open Library returned HTTP ${response.status}`);
      const payload = await response.json();
      if (!payload || !Array.isArray(payload.docs)) {
        throw new Error('Open Library returned an invalid search response');
      }

      const items = payload.docs.map(normalizeOpenLibraryBook).filter(Boolean);
      openLibraryCache = { items, expiresAt: Date.now() + OPEN_LIBRARY_CACHE_MS };
      return items;
    } catch (error) {
      console.warn(`[store] Open Library unavailable; using seeded catalog: ${error.message}`);
      openLibraryCache = { items: [], expiresAt: Date.now() + OPEN_LIBRARY_CACHE_MS };
      return [];
    } finally {
      openLibraryRequest = null;
    }
  })();
  return openLibraryRequest;
}

const BRANCH_BOOK_TERMS = {
  ECE: ['electronics', 'communication', 'signals', 'network theory', 'digital logic', 'microprocessors'],
  CSE: ['computer science', 'data structures', 'algorithms', 'programming', 'operating systems', 'digital logic'],
  EEE: ['electrical engineering', 'power systems', 'electrical machines', 'circuits'],
  ME: ['mechanical engineering', 'thermodynamics', 'fluid mechanics', 'manufacturing'],
  CE: ['civil engineering', 'structural engineering', 'geotechnical', 'environmental engineering']
};
const GENERAL_BOOK_TERMS = ['previous year', 'solved papers', 'engineering mathematics', 'general aptitude'];

function rankOpenLibraryBooks(items, context) {
  const branchTerms = BRANCH_BOOK_TERMS[String(context.branch && context.branch.code || '').toUpperCase()] || [];
  const examTerm = context.exam && context.exam.name
    ? plainText(context.exam.name).toLowerCase()
    : 'gate';
  return items
    .map((book, index) => {
      const text = `${book.title} ${book.description} ${book.publisher}`.toLowerCase();
      let score = text.includes(examTerm) ? 2 : 0;
      branchTerms.forEach((term) => {
        if (text.includes(term)) score += 4;
      });
      GENERAL_BOOK_TERMS.forEach((term) => {
        if (text.includes(term)) score += 1;
      });
      return { book, index, score };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.book);
}

async function storefrontProducts(context) {
  const localProducts = listProducts(context);
  const liveBooks = rankOpenLibraryBooks(await fetchOpenLibraryBooks(), context);
  if (!liveBooks.length) return { products: localProducts, source: 'seeded' };

  return { products: [...liveBooks, ...localProducts], source: 'open_library' };
}

function recommendedReferenceBooks({ examId, branchId }) {
  if (!examId || !branchId) return [];
  return db.prepare(
    `SELECT id, title, author, edition, cover_image, price_inr, external_url
       FROM store_products
      WHERE is_active = 1 AND external_url <> ''
        AND (exam_id IS NULL OR exam_id = ?)
        AND (branch_id IS NULL OR branch_id = ?)
      ORDER BY CASE WHEN branch_id = ? THEN 0 ELSE 1 END, title
      LIMIT 5`
  ).all(examId, branchId, branchId);
}

function productById(productId) {
  return db.prepare('SELECT * FROM store_products WHERE id = ? AND is_active = 1').get(productId) || null;
}

function purchasedProduct(userId, productId) {
  return Boolean(db.prepare(
    `SELECT 1 FROM store_order_items i
       JOIN store_orders o ON o.id = i.order_id
      WHERE o.user_id = ? AND i.product_id = ? AND o.payment_status = 'paid'
      LIMIT 1`
  ).get(userId, productId));
}

function isIncluded(userId, product) {
  return Boolean(
    product &&
    product.product_type === 'digital_pdf' &&
    product.subject_id &&
    packageService.isSubjectUnlocked(userId, product.subject_id)
  );
}

function canAccessDigital(userId, product) {
  return Boolean(
    product &&
    product.product_type === 'digital_pdf' &&
    (isIncluded(userId, product) || purchasedProduct(userId, product.id))
  );
}

function cartProducts(userId, cart = {}) {
  const products = [];
  for (const [rawId, rawQuantity] of Object.entries(cart)) {
    const productId = Number(rawId);
    const product = productById(productId);
    if (!product || product.external_url || isIncluded(userId, product)) continue;
    if (product.product_type === 'digital_pdf' && purchasedProduct(userId, productId)) continue;
    const quantity = product.product_type === 'digital_pdf'
      ? 1
      : Math.min(20, Math.max(1, Number(rawQuantity) || 1));
    products.push({ ...product, quantity, lineTotal: product.price_inr * quantity });
  }
  return products;
}

function makeStoreOrder(userId, products, address) {
  const invalidOrder = (message) => {
    const error = new Error(message);
    error.status = 400;
    error.code = 'INVALID_STORE_ORDER';
    return error;
  };
  if (!products.length) throw invalidOrder('Your cart is empty or contains items you already own.');
  const hasPhysical = products.some((item) => item.product_type === 'physical_book');
  if (hasPhysical && (!address || !address.fullName || !address.phone || !address.address ||
      !address.city || !address.state || !address.postalCode)) {
    throw invalidOrder('Complete the delivery address for your physical books.');
  }
  const total = products.reduce((sum, item) => sum + item.lineTotal, 0);
  if (!Number.isSafeInteger(total) || total < 1) throw invalidOrder('The cart total must be at least ₹1.');

  const create = db.transaction(() => {
    const result = db.prepare(
      `INSERT INTO store_orders (user_id, total_amount_inr, delivery_address)
       VALUES (?, ?, ?)`
    ).run(userId, total, JSON.stringify(hasPhysical ? address : {}));
    const orderId = Number(result.lastInsertRowid);
    const insertItem = db.prepare(
      'INSERT INTO store_order_items (order_id, product_id, quantity, price_inr) VALUES (?, ?, ?, ?)'
    );
    products.forEach((product) => insertItem.run(orderId, product.id, product.quantity, product.price_inr));
    return orderId;
  });
  return { id: create(), totalAmountInr: total };
}

function orderHistory(userId) {
  return db.prepare(
    `SELECT o.id, o.total_amount_inr, o.payment_status, o.status, o.created_at,
            i.product_id, i.quantity, i.price_inr, p.title, p.product_type
       FROM store_orders o
       JOIN store_order_items i ON i.order_id = o.id
       JOIN store_products p ON p.id = i.product_id
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC, o.id DESC, i.id`
  ).all(userId);
}

function downloadPath(product) {
  if (!product.download_path) return null;
  const fullPath = path.resolve(STORE_FILES, product.download_path);
  if (!fullPath.startsWith(STORE_FILES + path.sep) || !fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
    return null;
  }
  return fullPath;
}

function pdfEscape(value) {
  return String(value || '')
    .replace(/[^\x20-\x7e]/g, '?')
    .replace(/([\\()])/g, '\\$1')
    .slice(0, 200);
}

function generatePdf(product) {
  if (!product || !String(product.download_content || '').trim()) return null;
  const paragraphs = [
    product.title,
    product.author ? `By ${product.author}` : 'ExamPath Study Store',
    '',
    product.download_content.slice(0, 100000)
  ];
  const lines = [];
  paragraphs.join('\n').split(/\r?\n/).forEach((paragraph) => {
    if (!paragraph) {
      lines.push('');
      return;
    }
    let remaining = paragraph;
    while (remaining.length > 86) {
      let splitAt = remaining.lastIndexOf(' ', 86);
      if (splitAt < 1) splitAt = 86;
      lines.push(remaining.slice(0, splitAt));
      remaining = remaining.slice(splitAt).trimStart();
    }
    lines.push(remaining);
  });
  const pageLines = [];
  for (let index = 0; index < lines.length; index += 48) pageLines.push(lines.slice(index, index + 48));
  const pageIds = pageLines.map((_, index) => 4 + index * 2);
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageLines.length} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ];
  pageLines.forEach((page, index) => {
    const pageId = pageIds[index];
    const contentId = pageId + 1;
    const stream = `BT /F1 11 Tf 50 750 Td ${page
      .map((line, lineIndex) => `${lineIndex ? '0 -14 Td ' : ''}(${pdfEscape(line)}) Tj`)
      .join(' ')} ET`;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    objects.push(`<< /Length ${Buffer.byteLength(stream, 'ascii')} >>\nstream\n${stream}\nendstream`);
  });
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, 'ascii'));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf, 'ascii');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, 'ascii');
}

module.exports = {
  listProducts,
  storefrontProducts,
  normalizeOpenLibraryBook,
  fetchOpenLibraryBooks,
  recommendedReferenceBooks,
  productById,
  purchasedProduct,
  isIncluded,
  canAccessDigital,
  cartProducts,
  makeStoreOrder,
  orderHistory,
  downloadPath,
  generatePdf
};
