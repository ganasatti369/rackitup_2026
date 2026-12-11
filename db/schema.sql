-- ExamPath Phase 1 schema. Applied idempotently by db/migrate.js.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS phase3_migration_markers (
  migration_key TEXT PRIMARY KEY,
  applied_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS exam_categories (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  short_name  TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon        TEXT NOT NULL DEFAULT 'bi-mortarboard',
  accent      TEXT NOT NULL DEFAULT '#4F46E5',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_active   INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS exams (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id      INTEGER NOT NULL REFERENCES exam_categories(id) ON DELETE CASCADE,
  slug             TEXT NOT NULL UNIQUE,
  name             TEXT NOT NULL,
  short_name       TEXT NOT NULL,
  description      TEXT NOT NULL DEFAULT '',
  eligibility      TEXT NOT NULL DEFAULT '',
  exam_pattern     TEXT NOT NULL DEFAULT '',
  syllabus_summary TEXT NOT NULL DEFAULT '',
  exam_mode        TEXT NOT NULL DEFAULT 'Computer Based Test',
  conducting_body  TEXT NOT NULL DEFAULT '',
  exam_frequency   TEXT NOT NULL DEFAULT '',
  difficulty_level TEXT NOT NULL DEFAULT 'Moderate',
  official_url     TEXT,
  data_status      TEXT NOT NULL DEFAULT 'demo' CHECK (data_status IN ('demo','verified')),
  demo_note        TEXT,
  is_active        INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_exams_category ON exams(category_id);

CREATE TABLE IF NOT EXISTS exam_branches (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  exam_id     INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  slug        TEXT NOT NULL,
  code        TEXT NOT NULL,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  data_status TEXT NOT NULL DEFAULT 'demo',
  is_active   INTEGER NOT NULL DEFAULT 1,
  UNIQUE (exam_id, code)
);

CREATE TABLE IF NOT EXISTS subjects (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  branch_id         INTEGER NOT NULL REFERENCES exam_branches(id) ON DELETE CASCADE,
  name              TEXT NOT NULL,
  slug              TEXT NOT NULL,
  weightage_percent REAL NOT NULL DEFAULT 0,
  order_index       INTEGER NOT NULL DEFAULT 0,
  UNIQUE (branch_id, slug)
);

CREATE TABLE IF NOT EXISTS topics (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  subject_id        INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  name              TEXT NOT NULL,
  slug              TEXT NOT NULL,
  difficulty        TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy','medium','hard')),
  est_hours         REAL NOT NULL DEFAULT 4,
  is_high_weightage INTEGER NOT NULL DEFAULT 0,
  order_index       INTEGER NOT NULL DEFAULT 0,
  UNIQUE (subject_id, slug)
);
CREATE INDEX IF NOT EXISTS idx_topics_subject ON topics(subject_id);

CREATE TABLE IF NOT EXISTS subtopics (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id    INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  est_minutes INTEGER NOT NULL DEFAULT 45,
  order_index INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_subtopics_topic ON subtopics(topic_id);

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name     TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  mobile        TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS user_preferences (
  user_id            INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  language           TEXT NOT NULL DEFAULT 'en',
  education_category TEXT,
  current_level      TEXT CHECK (current_level IN ('beginner','intermediate','advanced')),
  daily_study_hours  REAL,
  target_date        TEXT,
  onboarding_step    INTEGER NOT NULL DEFAULT 1,
  onboarding_status  TEXT NOT NULL DEFAULT 'not_started'
                     CHECK (onboarding_status IN ('not_started','in_progress','completed')),
  created_at         TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at         TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS user_selected_exams (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exam_id    INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  branch_id  INTEGER REFERENCES exam_branches(id) ON DELETE SET NULL,
  is_primary INTEGER NOT NULL DEFAULT 0,
  added_at   TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, exam_id)
);

CREATE TABLE IF NOT EXISTS study_plans (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exam_id           INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  branch_id         INTEGER REFERENCES exam_branches(id) ON DELETE SET NULL,
  title             TEXT NOT NULL,
  current_level     TEXT NOT NULL,
  daily_study_hours REAL NOT NULL,
  target_date       TEXT NOT NULL,
  start_date        TEXT NOT NULL,
  end_date          TEXT NOT NULL,
  total_weeks       INTEGER NOT NULL DEFAULT 0,
  total_topics      INTEGER NOT NULL DEFAULT 0,
  required_hours    REAL NOT NULL DEFAULT 0,
  available_hours   REAL NOT NULL DEFAULT 0,
  feasibility       REAL NOT NULL DEFAULT 1,
  is_compressed     INTEGER NOT NULL DEFAULT 0,
  progress_percent  REAL NOT NULL DEFAULT 0,
  status            TEXT NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft','active','paused','completed')),
  is_active         INTEGER NOT NULL DEFAULT 1,
  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_plans_user ON study_plans(user_id, is_active);

CREATE TABLE IF NOT EXISTS roadmap_nodes (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  study_plan_id   INTEGER NOT NULL REFERENCES study_plans(id) ON DELETE CASCADE,
  parent_id       INTEGER REFERENCES roadmap_nodes(id) ON DELETE CASCADE,
  node_type       TEXT NOT NULL CHECK (node_type IN ('subject','topic','subtopic','milestone')),
  topic_id        INTEGER REFERENCES topics(id) ON DELETE SET NULL,
  title           TEXT NOT NULL,
  sequence_no     INTEGER NOT NULL,
  week_no         INTEGER NOT NULL DEFAULT 1,
  planned_date    TEXT NOT NULL,
  estimated_hours REAL NOT NULL DEFAULT 0,
  status          TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','in_progress','completed','skipped','deferred')),
  completed_at    TEXT
);
CREATE INDEX IF NOT EXISTS idx_nodes_plan_seq ON roadmap_nodes(study_plan_id, sequence_no);

CREATE TABLE IF NOT EXISTS topic_progress (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id        INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  study_plan_id   INTEGER REFERENCES study_plans(id) ON DELETE CASCADE,
  status          TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','in_progress','completed','skipped')),
  confidence      INTEGER NOT NULL DEFAULT 0 CHECK (confidence BETWEEN 0 AND 5),
  revision_count  INTEGER NOT NULL DEFAULT 0,
  last_studied_at TEXT,
  notes           TEXT,
  updated_at      TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, topic_id)
);

-- Infrastructure: SQLite-backed express-session store (see db/session-store.js)
CREATE TABLE IF NOT EXISTS sessions (
  sid     TEXT PRIMARY KEY,
  sess    TEXT NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires);

-- ==========================================================================
-- Phase 2: Learning system
-- ==========================================================================

-- Paid subject packages (₹100) gate the full notes. One package per subject.
CREATE TABLE IF NOT EXISTS subject_packages (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  subject_id    INTEGER NOT NULL UNIQUE REFERENCES subjects(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  price_inr     INTEGER NOT NULL DEFAULT 100,
  duration_days INTEGER NOT NULL DEFAULT 180,
  description   TEXT NOT NULL DEFAULT '',
  is_active     INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS user_packages (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  package_id   INTEGER NOT NULL REFERENCES subject_packages(id) ON DELETE CASCADE,
  purchased_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at   TEXT NOT NULL,
  UNIQUE (user_id, package_id)
);
CREATE INDEX IF NOT EXISTS idx_user_packages_user ON user_packages(user_id, expires_at);

CREATE TABLE IF NOT EXISTS lessons (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id         INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  title            TEXT NOT NULL,
  description      TEXT NOT NULL DEFAULT '',
  youtube_id       TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 12,
  order_index      INTEGER NOT NULL DEFAULT 0,
  is_free          INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_lessons_topic ON lessons(topic_id, order_index);

CREATE TABLE IF NOT EXISTS lesson_progress (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id    INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','completed')),
  completed_at TEXT,
  updated_at   TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS notes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id    INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  summary     TEXT NOT NULL DEFAULT '',
  body        TEXT NOT NULL DEFAULT '',
  is_premium  INTEGER NOT NULL DEFAULT 0,
  is_verified INTEGER NOT NULL DEFAULT 0,
  order_index INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_notes_topic ON notes(topic_id, order_index);

CREATE TABLE IF NOT EXISTS formulas (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id    INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  latex       TEXT NOT NULL,
  note        TEXT NOT NULL DEFAULT '',
  is_verified INTEGER NOT NULL DEFAULT 0,
  order_index INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_formulas_topic ON formulas(topic_id, order_index);

CREATE TABLE IF NOT EXISTS questions (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  exam_id        INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  subject_id     INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
  topic_id       INTEGER REFERENCES topics(id) ON DELETE SET NULL,
  source         TEXT NOT NULL DEFAULT 'practice' CHECK (source IN ('practice','pyq')),
  year           INTEGER,
  question_type  TEXT NOT NULL DEFAULT 'mcq' CHECK (question_type IN ('mcq','numerical')),
  difficulty     TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy','medium','hard')),
  question_text  TEXT NOT NULL,
  options        TEXT,
  correct_index  INTEGER,
  correct_value  REAL,
  tolerance      REAL NOT NULL DEFAULT 0,
  explanation    TEXT NOT NULL DEFAULT '',
  marks          REAL NOT NULL DEFAULT 1,
  is_verified    INTEGER NOT NULL DEFAULT 0,
  is_active      INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_questions_scope ON questions(exam_id, source, subject_id, year);

CREATE TABLE IF NOT EXISTS mock_tests (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  exam_id          INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  branch_id        INTEGER REFERENCES exam_branches(id) ON DELETE SET NULL,
  subject_id       INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
  title            TEXT NOT NULL,
  test_type        TEXT NOT NULL DEFAULT 'subject' CHECK (test_type IN ('subject','exam')),
  duration_minutes INTEGER NOT NULL DEFAULT 20,
  positive_marks   REAL NOT NULL DEFAULT 1,
  negative_marks   REAL NOT NULL DEFAULT 0.33,
  difficulty       TEXT NOT NULL DEFAULT 'medium',
  description      TEXT NOT NULL DEFAULT '',
  is_demo          INTEGER NOT NULL DEFAULT 1,
  is_active        INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS mock_test_questions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  mock_test_id INTEGER NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  question_id  INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  order_index  INTEGER NOT NULL DEFAULT 0,
  UNIQUE (mock_test_id, question_id)
);

CREATE TABLE IF NOT EXISTS mock_test_attempts (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id            INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mock_test_id       INTEGER NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  started_at         TEXT NOT NULL DEFAULT (datetime('now')),
  submitted_at       TEXT,
  status             TEXT NOT NULL DEFAULT 'in_progress'
                     CHECK (status IN ('in_progress','submitted','expired')),
  auto_submitted     INTEGER NOT NULL DEFAULT 0,
  score              REAL NOT NULL DEFAULT 0,
  total_marks        REAL NOT NULL DEFAULT 0,
  correct_count      INTEGER NOT NULL DEFAULT 0,
  wrong_count        INTEGER NOT NULL DEFAULT 0,
  unattempted_count  INTEGER NOT NULL DEFAULT 0,
  accuracy           REAL NOT NULL DEFAULT 0,
  time_taken_seconds INTEGER NOT NULL DEFAULT 0,
  answers_json       TEXT
);
CREATE INDEX IF NOT EXISTS idx_attempts_user ON mock_test_attempts(user_id, status);

CREATE TABLE IF NOT EXISTS question_attempts (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id     INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  attempt_id      INTEGER REFERENCES mock_test_attempts(id) ON DELETE CASCADE,
  context         TEXT NOT NULL DEFAULT 'practice' CHECK (context IN ('practice','pyq','mock')),
  selected_index  INTEGER,
  numerical_value REAL,
  is_correct      INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_qattempts_user ON question_attempts(user_id, question_id);

-- ==========================================================================
-- Phase 3: payments, store, AI quota and administration
-- ==========================================================================

CREATE TABLE IF NOT EXISTS payment_orders (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_type        TEXT NOT NULL CHECK (order_type IN ('package','store')),
  subject_id        INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
  store_order_id    INTEGER REFERENCES store_orders(id) ON DELETE SET NULL,
  provider_order_id TEXT UNIQUE,
  amount_inr        INTEGER NOT NULL CHECK (amount_inr > 0),
  currency          TEXT NOT NULL DEFAULT 'INR',
  receipt           TEXT NOT NULL UNIQUE,
  status            TEXT NOT NULL DEFAULT 'created'
                    CHECK (status IN ('created','pending','paid','failed')),
  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  verified_at       TEXT
);
CREATE INDEX IF NOT EXISTS idx_payment_orders_user ON payment_orders(user_id, created_at);

CREATE TABLE IF NOT EXISTS payments (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  payment_order_id  INTEGER NOT NULL REFERENCES payment_orders(id) ON DELETE CASCADE,
  provider_payment_id TEXT NOT NULL UNIQUE,
  signature         TEXT NOT NULL,
  amount_inr        INTEGER NOT NULL,
  currency          TEXT NOT NULL DEFAULT 'INR',
  status            TEXT NOT NULL CHECK (status IN ('captured','failed')),
  verified_at       TEXT NOT NULL DEFAULT (datetime('now')),
  provider_payload  TEXT NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS access_grants (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id          INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id       INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  payment_id       INTEGER REFERENCES payments(id) ON DELETE SET NULL,
  source           TEXT NOT NULL DEFAULT 'payment',
  starts_at        TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at       TEXT NOT NULL,
  created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_access_grants_user_subject_expiry
  ON access_grants(user_id, subject_id, expires_at);

CREATE TABLE IF NOT EXISTS ai_usage (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  usage_date   TEXT NOT NULL,
  usage_scope  TEXT NOT NULL DEFAULT 'free',
  count        INTEGER NOT NULL DEFAULT 0 CHECK (count >= 0),
  UNIQUE (user_id, usage_date, usage_scope)
);

CREATE TABLE IF NOT EXISTS ai_config (
  id            INTEGER PRIMARY KEY CHECK (id = 1),
  free_limit    INTEGER NOT NULL DEFAULT 5 CHECK (free_limit BETWEEN 1 AND 1000),
  package_limit INTEGER NOT NULL DEFAULT 50 CHECK (package_limit BETWEEN 1 AND 10000),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS store_products (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  product_type     TEXT NOT NULL CHECK (product_type IN ('physical_book','digital_pdf')),
  subject_id       INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
  exam_id          INTEGER REFERENCES exams(id) ON DELETE SET NULL,
  branch_id        INTEGER REFERENCES exam_branches(id) ON DELETE SET NULL,
  title            TEXT NOT NULL,
  author           TEXT NOT NULL DEFAULT '',
  edition          TEXT NOT NULL DEFAULT '',
  isbn             TEXT NOT NULL DEFAULT '',
  external_url     TEXT NOT NULL DEFAULT '',
  description      TEXT NOT NULL DEFAULT '',
  cover_image      TEXT NOT NULL DEFAULT '',
  price_inr        INTEGER NOT NULL CHECK (price_inr >= 0),
  preview_snippet  TEXT NOT NULL DEFAULT '',
  download_content TEXT NOT NULL DEFAULT '',
  download_path    TEXT NOT NULL DEFAULT '',
  is_active        INTEGER NOT NULL DEFAULT 1,
  created_at       TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at       TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_store_products_recommend
  ON store_products(is_active, exam_id, branch_id, product_type);

CREATE TABLE IF NOT EXISTS store_orders (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  payment_order_id  INTEGER REFERENCES payment_orders(id) ON DELETE SET NULL,
  total_amount_inr  INTEGER NOT NULL CHECK (total_amount_inr >= 0),
  delivery_address  TEXT NOT NULL DEFAULT '{}',
  payment_status    TEXT NOT NULL DEFAULT 'pending'
                    CHECK (payment_status IN ('pending','paid','failed')),
  status            TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','placed','confirmed','shipped','delivered','cancelled')),
  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS store_order_items (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id    INTEGER NOT NULL REFERENCES store_orders(id) ON DELETE CASCADE,
  product_id  INTEGER NOT NULL REFERENCES store_products(id) ON DELETE RESTRICT,
  quantity    INTEGER NOT NULL DEFAULT 1 CHECK (quantity BETWEEN 1 AND 20),
  price_inr   INTEGER NOT NULL CHECK (price_inr >= 0)
);
CREATE INDEX IF NOT EXISTS idx_store_order_user ON store_orders(user_id, created_at);

CREATE TABLE IF NOT EXISTS admin_users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('admin','content_editor')),
  is_active     INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
