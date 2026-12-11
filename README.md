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
npm run seed         # seeds 9 categories, 10 exams, GATE syllabi, and a demo account
npm run dev          # http://localhost:3000
```

Then, in a second terminal:

```powershell
npm run smoke        # 40 end-to-end route checks against the running server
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
```

Generate a secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The server refuses to boot if `SESSION_SECRET` is missing or shorter than 16 characters.
Set the Adaption AI and Razorpay values below to enable provider-backed checkouts and mentor responses.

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

12 domain tables plus a `sessions` table:

`users`, `user_preferences`, `exam_categories`, `exams`, `exam_branches`, `subjects`, `topics`,
`subtopics`, `user_selected_exams`, `study_plans`, `roadmap_nodes`, `topic_progress`, `sessions`.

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

## Project structure

```
server.js                 Express wiring, static mounts, session, CSRF, error handlers
config/
  env.js                  Environment validation
  brand.js                Brand name, tagline, palette (single source of truth)
db/
  index.js                better-sqlite3 connection, WAL, foreign keys
  schema.sql              12 domain tables + sessions
  migrate.js              Idempotent schema apply, --reset support
  session-store.js        SQLite-backed express-session store
seed/
  index.js                Seeder (one transaction)
  exam-categories.js      The 9 categories
  exams.js                10 exams with comparison-card content
  curriculum-gate.js      GATE ECE/CSE/EEE/ME/CE syllabi
  curriculum-other.js     Syllabi for the other 8 categories
  demo-user.js            Demo account with a live, partly-complete plan
middleware/
  auth.js                 loadUser, requireAuth/Guest/Onboarded, requireStep(n)
  csrf.js                 Synchronizer-token CSRF
  rate-limit.js           Auth rate limiting
  locals.js               Shared template locals
  errors.js               404 / 500 handlers
services/
  auth-service.js         bcrypt hashing, user creation, authentication
  exam-service.js         Categories, exams, branches, curriculum tree
  onboarding-service.js   Wizard step persistence, selections
  plan-generator.js       Roadmap algorithm (pure)
  plan-service.js         Plan persistence, activation, regeneration
  progress-service.js     Node toggling, reordering, chart data
routes/                   index, auth, onboarding, dashboard, roadmap, exams, api
views/                    EJS templates (partials, auth, onboarding, dashboard, roadmap, exams)
public/                   app.css, app.js, onboarding.js, roadmap.js, dashboard.js
scripts/
  smoke.mjs               40 end-to-end route checks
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
- Helmet is enabled; **CSP is disabled in Phase 1** because Bootstrap and the Chart.js bootstrap
  block use inline styles. A nonce-based CSP is Phase 2 work.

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

## Not in Phase 1

- Email verification, password reset, mobile OTP
- Per-subtopic progress tracking (subtopics render as an inline checklist under each topic)
- Mock tests, question banks, analytics over time
- Admin/content management UI
- Nonce-based CSP
- Deployment configuration

Authored by [OxCode](https://oxcode.ai)
