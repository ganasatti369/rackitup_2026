# ExamPath

A personalised competitive exam preparation platform.

> **We tell students what to study, where to study and what to do next.**

Students pick their exams, say how many hours a day they have and when they are sitting the
exam. ExamPath turns that into an ordered, editable subject-by-subject study roadmap with dated
milestones, and a dashboard that always shows one next action.

`ExamPath` is a temporary brand name — see [Renaming the brand](#renaming-the-brand).

---

## Stack

| Layer | Choice |
|---|---|
| Server | Node.js + Express **4.21.2** (pinned) |
| Database | SQLite via **better-sqlite3 ^12** (pinned — v13 still invokes node-gyp on Windows) |
| Passwords | **bcryptjs** (pure JS, no native build step), cost 10 |
| Sessions | `express-session` with a SQLite-backed store (survives restarts) |
| CSRF | Hand-rolled synchronizer token (`csurf` is deprecated) |
| Validation | `express-validator` |
| Views | EJS server-rendered templates |
| Frontend | HTML5, CSS3, Bootstrap 5.3, vanilla JS, Chart.js 4 |

Bootstrap, Bootstrap Icons and Chart.js are served from `node_modules` at `/vendor/*`, so the
app works offline and versions are pinned by `package.json` rather than a CDN.

---

## Quick start

**Prerequisites:** Node.js 20 or newer, and npm.

```powershell
npm install
npm run migrate      # creates data/exampath.db and the schema
npm run seed         # seeds exams, GATE syllabi, learning content, store, and demo accounts
npm run dev          # http://localhost:3000
```

Then, in a second terminal:

```powershell
npm run smoke        # 108 end-to-end route checks against the running server
```

### Seed accounts

Set `DEMO_INITIAL_PASSWORD` and `ADMIN_INITIAL_PASSWORD` in the ignored local `.env` before
running `npm run reset` on a fresh database. The seed creates `demo@exampath.app` and
`admin@exampath.app` without printing their passwords; choose unique values and do not reuse
production credentials.

The demo account has finished onboarding and has a live GATE ECE plan about one third complete,
so the dashboard and both charts have real data immediately.

### Scripts

| Script | What it does |
|---|---|
| `npm start` | Start the server |
| `npm run dev` | Start with nodemon |
| `npm run migrate` | Apply `db/schema.sql` (idempotent) |
| `npm run seed` | Seed content + demo user (skips if content already exists) |
| `npm run seed -- --force` | Wipe content and reseed |
| `npm run reset` | Delete the database file, then migrate and seed |
| `npm run smoke` | End-to-end route verification |

### Environment

`.env` is created from `.env.example`:

```
PORT=3000
NODE_ENV=development
SESSION_SECRET=<32-byte random hex>
BRAND_NAME=ExamPath
DEMO_INITIAL_PASSWORD=<unique demo password>
ADMIN_INITIAL_PASSWORD=<unique admin password>

# Phase 3 - AI Mentor (OpenAI-compatible endpoint)
AI_BASE_URL=https://api.prod.adaptionlabs.ai/api/v1
AI_API_KEY=<provider key>
AI_MODEL=qwen3.5-397b

# Phase 3 - Razorpay checkout
RAZORPAY_KEY_ID=<test or live key id>
RAZORPAY_KEY_SECRET=<key secret>
RAZORPAY_WEBHOOK_SECRET=<webhook secret>
```

Generate a secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The server refuses to boot if `SESSION_SECRET` is missing or shorter than 16 characters.
Set the Adaption AI and Razorpay values above to enable provider-backed checkouts and mentor responses.

## What Phase 2 includes

Phase 2 turned the Phase 1 roadmap into a working study surface: a personalised home dashboard,
six learning modules and the student profile, all filtered to the student's active exam and branch.

### Personalised Student Home Dashboard (`/dashboard`)

- **Greeting** — "Hello, <first name>!" with the active exam and branch badges and a short
  encouraging line that changes with plan progress.
- **Active examination card** — exam name, branch, exam mode, frequency, difficulty, exam pattern
  and syllabus summary, with a "To be announced" demo badge and a working **View Exam Details**
  Bootstrap modal.
- **Next Step for You** — one concrete action derived from the first incomplete roadmap topic, e.g.
  "Today, complete Rank of a Matrix: watch the 5 lessons, read the notes, solve 3 practice
  questions", with a **Start Learning** button into that topic.
- **Continue Learning** — the first unwatched lesson, its topic completion percentage and a
  **Continue Watching** button.
- **8 module quick-cards** filtered to the active exam/branch: Exam Details, Video Lessons, Notes,
  Important Formulas, Practice Questions, PYQs, Mock Tests, AI Mentor.
- **Package expiry banner** — consolidates every subject package expiring within 7 days into one
  banner with a per-package chip in the 7, 3 or 1 day bucket.

### Navigation

Exactly four destinations — **Home**, **My Learning**, **AI Mentor**, **Profile** — as a desktop top
bar and a fixed mobile bottom nav (safe-area aware, hidden from 992px up). Roadmap stays reachable
from the dashboard and the learning hub rather than taking a fifth slot.

### Learning modules

| Route | What it does |
|---|---|
| `/learning` | Hub: lesson progress, the eight modules, subject packages |
| `/learning/videos` | Sequential topic-wise lessons with a **Mark as Completed** button that persists to `lesson_progress` |
| `/learning/notes` | Topic-wise notes; free previews plus package-locked long notes |
| `/learning/formulas` | KaTeX-rendered formula sheets with **Print / Save PDF** |
| `/learning/practice` | MCQ and numerical runner filtered by subject, topic, year and difficulty |
| `/learning/pyqs` | The same runner restricted to verified official PYQs |
| `/learning/mock-tests` | Timed subject- and exam-level papers with results and Chart.js breakdowns |
| `/profile` | Exam, branch, level, target date, progress and active packages |

**Completion advances the roadmap.** Marking the last lesson of a topic complete also ticks that
topic's roadmap node, which is what moves "Next Step for You" on the dashboard — the two are one
state, not two.

**Notes and packages.** Every subject has a ₹100 subject package. Free sample notes stay readable;
the long notes render a truncated preview behind a fade with the package call to action.
`POST /learning/notes/:id/unlock` is a demo grant that records a `user_packages` row without taking
payment, which is also what makes the expiry banner testable.

**Video lessons.** `lessons.youtube_id` is nullable. With an id the page embeds a
`youtube-nocookie` iframe; without one it renders a "Find this lesson on YouTube" search link
instead of a broken embed, so real video ids can be dropped in without touching a template.

**Mock tests.** `mock_tests` carries `positive_marks` (default 1) and `negative_marks` (default
0.33). The runner shows a countdown from `started_at`, the timer auto-submits at zero, and a reload
after the deadline still closes the attempt server-side. Results show score, accuracy, a subject
breakdown and a difficulty doughnut, with chart data injected through
`<script type="application/json" id="mock-chart-data">` and parsed client-side.

### Student profile (`/profile`)

Everything the wizard collected plus everything the student has actually done: exam and branch,
education category, current level, daily study hours, target date, language, roadmap percentage,
lessons watched, practice accuracy, mock-test average, and active subject packages with expiry
dates. **Sign out** lives here too, because the main navigation is capped at four items.

### Seeded learning content

GATE ECE and CSE: **42 lessons, 21 notes, 61 formulas, 44 questions** (MCQ and numerical, practice
and verified PYQs) and **4 mock tests**. Linear Algebra carries the full five-lesson sequence
(Introduction to Matrices → Types of Matrices → Rank of a Matrix → System of Linear Equations →
Eigenvalues and Eigenvectors).

### Verification

```powershell
npm run smoke                 # 108 route checks
node scripts/check-phase2.js  # 62 acceptance checks against the rendered HTML
node scripts/check-syntax.js  # parses every JS file and EJS template
```

`check-phase2.js` asserts the Phase 2 brief directly: the greeting, the exam card fields and modal,
the next-step wording, the continue card, all 8 quick-cards, the expiry banner buckets, the exact
four nav items in order, the lesson sequence, the KaTeX and print controls, the practice/PYQ
filters and verified tags, and the mock-test timer, submit and chart JSON.

---

## Phase 3

- **AI Mentor:** OpenAI-compatible Adaption chat completions (`AI_BASE_URL`, `AI_API_KEY`, and
  `AI_MODEL`). The system prompt includes the active exam, branch, selected language, and verified
  notes/formulas from SQLite. Daily doubt quotas are 5 for free subjects and 50 for a subject with
  an active package; failed or unavailable AI calls use the existing local response.
- **Subject packages:** ₹100 for 180 days, with no auto-renewal. Payment orders are created by the
  server and verified by Razorpay checkout signatures and captured payment details. Configure
  `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` for test/live checkout.
  Non-production environments also show a server-verified payment simulation control.
- **Study Store:** `/store` provides exam/branch recommendations, physical book carts and delivery
  details, and digital PDF previews/downloads. Admin products can point to a PDF in
  `data/store-files` or generate one from their saved download content; a verified purchase or
  active matching subject package is required to download.
- **Admin:** `/admin/login` uses an independent admin session. The seeded account is
  `admin@exampath.app`; its initial password comes from `ADMIN_INITIAL_PASSWORD`. Roles are
  `admin` and `content_editor`, with student purchase, expiry, AI-limit, and fulfilment controls
  reserved for admins.
- **Expiry:** Paid resources are checked against active backend grants. Package expiry warnings
  appear on the dashboard in the final seven days. Learning progress and submitted test history
  are preserved after expiry.

---

## What Phase 1 includes

### 1. Database and seed data

Phase 1 introduced the 13 core tables (`users`, `user_preferences`, `exam_categories`, `exams`,
`exam_branches`, `subjects`, `topics`, `subtopics`, `user_selected_exams`, `study_plans`,
`roadmap_nodes`, `topic_progress`, `sessions`). Phase 2 and Phase 3 took the schema to
**34 tables** — see [Database](#database) for the full list.

Seeded content:

- **9 exam categories** — GATE, CAT, UPSC, SSC, Banking, Railway, ESE, State PSC, Defence
- **10 exams** with description, eligibility, exam pattern, syllabus summary, exam mode,
  conducting body and frequency
- **14 branches** — GATE ECE/CSE/EEE/ME/CE plus a `GEN` branch for every other exam, so plan
  generation has one uniform input
- **92 subjects, 329 topics, 835 subtopics** with per-subject weightages normalised to 100

### 2. Authentication

Register (full name, email, mobile, password, confirm password), login and logout. Validation
runs on the client (`required`, `minlength`, `type=email`) **and** on the server
(`express-validator`), with inline errors and no loss of typed values. Passwords are hashed with
bcrypt. Sessions are regenerated on login to prevent session fixation.

### 3. Onboarding wizard

| Step | Content |
|---|---|
| 1 | Language and education category |
| 2 | Multi-select from the 9 categories, with branch selection for GATE |
| 3 | Comparison cards: description, eligibility, exam pattern, syllabus summary, exam mode, and a "Start preparation" button per exam |
| 4 | Current level, daily study hours, target date → generates an ordered roadmap preview |
| 5 | "Are you ready to begin?" — start now, or save progress and resume later |

Step guards run forward and backward: you cannot skip ahead, and an onboarded user is sent
straight to the dashboard.

### 4. Dashboard and roadmap

- **Next best action** card computed from the first incomplete roadmap node
- Progress ring, subject progress bars, upcoming milestones
- Two Chart.js charts: completed/remaining topics per subject, and planned vs completed hours per week
- Editable roadmap: tick topics off, move them up or down, or rebuild from current inputs
  (completed topics are preserved across a rebuild)

---

## How the roadmap is generated

`services/plan-generator.js` is a pure function — no DB, no HTTP.

1. `weeklyCapacity = dailyHours × 5.5` (productive days, not calendar days)
2. Topic hours are scaled by level: beginner ×1.4, intermediate ×1.0, advanced ×0.75
3. Subjects are ordered by weightage descending
4. Topics within a subject are ordered by difficulty (beginner) or high-weightage-first
5. Cumulative hours become week numbers and planned dates
6. A milestone node is inserted after every subject
7. If the target date cannot hold the full syllabus, the lowest-weightage topics are deferred and
   the plan is flagged as compressed with the exact shortfall shown

---

## Database

**34 tables**, applied idempotently from `db/schema.sql`. Every table is created with
`CREATE TABLE IF NOT EXISTS`, so `npm run migrate` is safe to re-run.

**Core — Phase 1 (13 tables)**

`users`, `user_preferences`, `exam_categories`, `exams`, `exam_branches`, `subjects`, `topics`,
`subtopics`, `user_selected_exams`, `study_plans`, `roadmap_nodes`, `topic_progress`, `sessions`.

The taxonomy is three levels deep (`subjects` → `topics` → `subtopics`) so a roadmap node points at
a stable topic row instead of duplicating a name as free text. `user_selected_exams` stores the
multi-select from onboarding step 2, and `sessions` is the express-session store.

**Learning system — Phase 2 (11 tables)**

`lessons`, `lesson_progress`, `notes`, `formulas`, `questions`, `question_attempts`,
`mock_tests`, `mock_test_questions`, `mock_test_attempts`, `subject_packages`, `user_packages`.

`lesson_progress` is unique on `(user_id, lesson_id)` and `topic_progress` on `(user_id, topic_id)`,
so re-marking a lesson is an upsert rather than a duplicate row. `questions` carries both
`correct_index` (MCQ) and `correct_value` + `tolerance` (numerical), with `source = 'pyq'` and
`is_verified` driving the "Verified official" badge. Mock marking lives in the `mock_tests` row
(`positive_marks`, `negative_marks`), not in code.

**Commerce and access — Phase 3 (10 tables)**

`payment_orders`, `payments`, `access_grants`, `store_products`, `store_orders`,
`store_order_items`, `ai_usage`, `ai_config`, `admin_users`, `phase3_migration_markers`.

`access_grants` is the single source of truth for "is this resource paid for right now", which is
what both the notes paywall and the store downloads check. `ai_usage` tracks the daily doubt quota
per user.

---

## Project structure

```
server.js                 Express wiring, static mounts, session, CSRF, error handlers
config/
  env.js                  Environment validation
  brand.js                Brand name, tagline, palette (single source of truth)
db/
  index.js                better-sqlite3 connection, WAL, foreign keys
  schema.sql              34 tables across Phase 1, 2 and 3
  migrate.js              Idempotent schema apply, --reset support
  session-store.js        SQLite-backed express-session store
middleware/
  auth.js                 loadUser, requireAuth/Guest/Onboarded, requireStep(n)
  csrf.js                 Synchronizer-token CSRF
  paid-access.js          Package and purchase entitlement checks
  rate-limit.js           Auth and AI rate limiting
  locals.js               Shared template locals
  errors.js               404 / 500 handlers
services/
  auth-service.js         bcrypt hashing, user creation, authentication
  exam-service.js         Categories, exams, branches, curriculum tree
  onboarding-service.js   Wizard step persistence, selections
  plan-generator.js       Roadmap algorithm (pure)
  plan-service.js         Plan persistence, activation, regeneration
  progress-service.js     Node toggling, reordering, chart data
  learning-service.js     Lesson / note / formula feeds, next step, module counts
  package-service.js      ₹100 subject packages, expiry buckets, grants
  quiz-service.js         Practice and PYQ filtering, grading, attempts
  mock-service.js         Timed attempts, positive/negative marking, breakdowns
  mentor-service.js       Local rule-based mentor insights and answers
  payment-service.js      Razorpay orders, signature verification, captures
  store-service.js        Study Store products, carts, orders, downloads
routes/
  index.js                Landing page
  auth.js                 Register, login, logout
  onboarding.js           Five-step wizard
  dashboard.js            Personalised home dashboard
  learning.js             Videos, notes, formulas, practice, PYQs, mock tests
  mentor.js               AI Mentor page and questions
  profile.js              Student profile
  roadmap.js              Roadmap view, toggles, reorder, regenerate
  exams.js                Exam detail and syllabus
  packages.js             Subject package purchase
  payments.js             Payment callbacks and webhook
  store.js                Study Store
  admin.js                Admin console
  api.js                  JSON endpoints for charts
seed/
  index.js                Content seeder (one transaction)
  exam-categories.js      The 9 categories
  exams.js                10 exams with comparison-card content
  curriculum-gate.js      GATE ECE/CSE/EEE/ME/CE syllabi
  curriculum-other.js     Syllabi for the other 8 categories
  learning-content.js     GATE ECE + CSE lessons, notes, formulas, questions, mock tests
  learning-note-content.js    Long-form note bodies
  learning-note-expansions.js Worked examples appended to the long notes
  learning-seed.js        Loads the learning content into SQLite
  phase3.js               Store products, admin account, Phase 3 fixtures
  demo-user.js            Demo account with a live, partly-complete plan
utils/
  async-handler.js        Async route wrapper
  dates.js                UTC date helpers
  note-content.js         Note body rendering helpers
  slugify.js              Slug generation
  validators.js           express-validator rule sets
views/
  partials/               head, nav, bottom-nav, flash, csrf-field, demo-badge, footer,
                          wizard-progress, recommended-books, chart-range-legend
  auth/                   login, register
  onboarding/             step-1 … step-5
  learning/               hub, videos, notes, note-detail, formulas, practice, pyqs,
                          question, mock-tests, mock-runner, mock-results, no-branch
  exams/                  Exam detail and syllabus
  packages/               Package purchase
  payments/               Checkout and result
  store/                  Store listing, cart, orders
  admin/                  Admin console
  errors/                 404, 500
  landing.ejs, dashboard.ejs, mentor.ejs, profile.ejs, roadmap.ejs
public/
  css/app.css             Design tokens, components, print styles
  js/                     app, onboarding, roadmap, dashboard, learning, formulas,
                          mock-test, mock-results, chart-colors
scripts/
  smoke.mjs               108 end-to-end route checks
  check-phase2.js         Phase 2 acceptance checks against rendered HTML
  check-next-step.js      Verifies lesson completion advances Next Step
  check-syntax.js         Parses every JS file and EJS template
  check-learning.js       Confirms the seeded learning content counts
  set-initial-passwords.js  Re-hashes the seeded demo/admin accounts from .env
  check-native.js         Confirms better-sqlite3 loads
```

---

## Security notes

- Passwords hashed with bcrypt (bcryptjs, cost 10 — roughly equal wall-clock to native cost 12)
- Sessions in SQLite with `httpOnly`, `sameSite=lax`, and `secure` when `NODE_ENV=production`
- Session regenerated on login; CSRF token reissued with it
- CSRF protection on every non-GET request, via `_csrf` form field or `x-csrf-token` header
- Rate limiting on `/login` and `/register`
- All SQL goes through prepared statements
- Helmet is enabled with a **nonce-based CSP**. Every inline `<script>` carries
  `nonce="<%= cspNonce %>"`, and chart data travels in `application/json` blocks that are parsed
  rather than executed.

---

## Demo data disclaimer

Exam dates, fees, vacancy counts and similar time-sensitive facts are **not** stated as fact
anywhere in this codebase. Every exam row carries `data_status = 'demo'` and a `demo_note`, and the
UI renders a **Demo / To be announced** badge from them. Target dates in the generator are always
computed relative to today, so seeded data cannot silently go stale.

Syllabus content is realistic sample material — verify it against the official notification before
relying on it.

---

## Renaming the brand

Edit `BRAND_NAME` in `.env`, or `config/brand.js` for the tagline and palette. Every template reads
`brand.name` from `res.locals`, so there is nothing else to change.

---

## Troubleshooting

**`better-sqlite3` fails to install.**
Stay on `^12` — it ships prebuilt binaries. v13 can fall back to `node-gyp` on Windows even when a
prebuilt exists. If a build is unavoidable, install the Node installer's "Tools for Native
Modules" option.

**Port 3000 is in use.**
Change `PORT` in `.env`.

**Sessions behave oddly after a restart.**
They should not — they live in the `sessions` table. Run `npm run reset` if the database file is
in a strange state.

**Charts do not appear.**
Check the browser console. The data comes from `<script type="application/json" id="chart-data">`
and is parsed by `public/js/dashboard.js`; if that script fails to load, the panel stays empty.

**Start over completely.**

```powershell
npm run reset
```

---

**Designed & Built by Team Leader Gana, and Teammates Jaswanthi, Nishanth, and Venu — Built for Rack It Up 2026.**

Authored by [OxCode](https://oxcode.ai)
