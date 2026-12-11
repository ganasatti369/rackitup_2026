'use strict';
/**
 * Static check: parses every JS file and compiles every EJS template without
 * rendering or booting the server. Catches syntax errors that would otherwise
 * only surface at request time.
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ejs = require('ejs');

const root = path.join(__dirname, '..');

const jsFiles = [
  'server.js',
  'db/index.js',
  'db/migrate.js',
  'db/session-store.js',
  'middleware/auth.js',
  'middleware/csrf.js',
  'middleware/errors.js',
  'middleware/locals.js',
  'middleware/paid-access.js',
  'routes/dashboard.js',
  'routes/learning.js',
  'routes/mentor.js',
  'routes/packages.js',
  'routes/payments.js',
  'routes/store.js',
  'routes/admin.js',
  'routes/profile.js',
  'routes/api.js',
  'routes/roadmap.js',
  'routes/exams.js',
  'routes/auth.js',
  'routes/onboarding.js',
  'routes/index.js',
  'services/learning-service.js',
  'services/package-service.js',
  'services/payment-service.js',
  'services/store-service.js',
  'services/quiz-service.js',
  'services/mock-service.js',
  'services/mentor-service.js',
  'services/plan-service.js',
  'services/progress-service.js',
  'services/exam-service.js',
  'services/auth-service.js',
  'services/onboarding-service.js',
  'services/plan-generator.js',
  'public/js/chart-colors.js',
  'public/js/dashboard.js',
  'public/js/mock-results.js',
  'seed/index.js',
  'seed/phase3.js',
  'seed/demo-user.js',
  'seed/learning-content.js',
  'seed/learning-note-content.js',
  'seed/learning-seed.js',
  'utils/note-content.js'
];

function walk(dir, ext, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, ext, out);
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

let failures = 0;

for (const rel of jsFiles) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) {
    console.log(`MISSING ${rel}`);
    failures += 1;
    continue;
  }
  try {
    new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });
  } catch (err) {
    failures += 1;
    console.log(`JS FAIL  ${rel}\n         ${err.message}`);
  }
}

const templates = walk(path.join(root, 'views'), '.ejs', []);
for (const file of templates) {
  try {
    ejs.compile(fs.readFileSync(file, 'utf8'), { filename: file });
  } catch (err) {
    failures += 1;
    console.log(`EJS FAIL ${path.relative(root, file)}\n         ${err.message}`);
  }
}

console.log(
  `\nchecked ${jsFiles.length} js files and ${templates.length} templates: ` +
    (failures === 0 ? 'all parse cleanly' : `${failures} failure(s)`)
);

process.exit(failures === 0 ? 0 : 1);
