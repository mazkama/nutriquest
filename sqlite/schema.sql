PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'participant' CHECK (role IN ('participant', 'facilitator', 'admin')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
) STRICT;

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS idx_sessions_profile ON sessions(profile_id);

CREATE TABLE IF NOT EXISTS password_resets (
  token_hash TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS participants (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  participant_code TEXT NOT NULL UNIQUE,
  toddler_age_group TEXT CHECK (toddler_age_group IN ('1-2_tahun','2-3_tahun','3-5_tahun'))
) STRICT;

-- Long secret behind a participant's QR login link. Kept readable so the card can be shown again;
-- it grants the same access as the participant code, and can be replaced from the profile page.
CREATE TABLE IF NOT EXISTS participant_login_tokens (
  participant_id TEXT PRIMARY KEY REFERENCES participants(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS facilitator_participants (
  facilitator_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  PRIMARY KEY (facilitator_id, participant_id)
) STRICT;

CREATE TABLE IF NOT EXISTS levels (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  order_number INTEGER NOT NULL UNIQUE CHECK (order_number BETWEEN 1 AND 10),
  passing_score INTEGER NOT NULL DEFAULT 60 CHECK (passing_score BETWEEN 0 AND 100),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1))
) STRICT;

CREATE TABLE IF NOT EXISTS game_scenarios (
  id TEXT PRIMARY KEY,
  level_id TEXT NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  illustration_url TEXT,
  profile_data TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(profile_data))
) STRICT;

CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  level_id TEXT NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
  scenario_id TEXT REFERENCES game_scenarios(id) ON DELETE SET NULL,
  question_text TEXT NOT NULL,
  explanation TEXT NOT NULL,
  points INTEGER NOT NULL CHECK (points BETWEEN 0 AND 100),
  order_number INTEGER NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1))
) STRICT;
CREATE INDEX IF NOT EXISTS idx_questions_level ON questions(level_id, order_number);

CREATE TABLE IF NOT EXISTS answer_options (
  id TEXT PRIMARY KEY,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  answer_text TEXT NOT NULL,
  is_correct INTEGER NOT NULL CHECK (is_correct IN (0,1))
) STRICT;
CREATE INDEX IF NOT EXISTS idx_options_question ON answer_options(question_id);

CREATE TABLE IF NOT EXISTS game_sessions (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  level_id TEXT NOT NULL REFERENCES levels(id),
  score INTEGER NOT NULL CHECK (score >= 0),
  max_score INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('in_progress','completed','abandoned')),
  points_awarded INTEGER NOT NULL CHECK (points_awarded IN (0,1)),
  metadata TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(metadata)),
  completed_at TEXT NOT NULL
) STRICT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_game_first_reward ON game_sessions(participant_id, level_id) WHERE points_awarded = 1;

CREATE TABLE IF NOT EXISTS game_answers (
  session_id TEXT NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id),
  selected_option_id TEXT REFERENCES answer_options(id) ON DELETE SET NULL,
  is_correct INTEGER NOT NULL CHECK (is_correct IN (0,1)),
  points_earned INTEGER NOT NULL,
  PRIMARY KEY (session_id, question_id)
) STRICT;

CREATE TABLE IF NOT EXISTS participant_progress (
  participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  level_id TEXT NOT NULL REFERENCES levels(id),
  is_completed INTEGER NOT NULL CHECK (is_completed IN (0,1)),
  best_score INTEGER NOT NULL CHECK (best_score BETWEEN 0 AND 100),
  attempts_count INTEGER NOT NULL,
  first_completed_at TEXT,
  PRIMARY KEY (participant_id, level_id)
) STRICT;

CREATE TABLE IF NOT EXISTS badges (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS participant_badges (
  participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  badge_code TEXT NOT NULL REFERENCES badges(code),
  earned_at TEXT NOT NULL,
  PRIMARY KEY (participant_id, badge_code)
) STRICT;

CREATE TABLE IF NOT EXISTS assessment_questions (
  id TEXT PRIMARY KEY,
  assessment_type TEXT NOT NULL CHECK (assessment_type IN ('pre_test','post_test','both')),
  question_text TEXT NOT NULL,
  order_number INTEGER NOT NULL,
  points INTEGER NOT NULL CHECK (points BETWEEN 1 AND 100),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1))
) STRICT;

CREATE TABLE IF NOT EXISTS assessment_options (
  id TEXT PRIMARY KEY,
  question_id TEXT NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
  option_text TEXT NOT NULL,
  is_correct INTEGER NOT NULL CHECK (is_correct IN (0,1))
) STRICT;
CREATE INDEX IF NOT EXISTS idx_assessment_options ON assessment_options(question_id);

CREATE TABLE IF NOT EXISTS assessment_sessions (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  assessment_type TEXT NOT NULL CHECK (assessment_type IN ('pre_test','post_test')),
  total_score INTEGER NOT NULL CHECK (total_score BETWEEN 0 AND 100),
  correct_count INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  completed_at TEXT NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS idx_assessment_history ON assessment_sessions(participant_id, completed_at DESC);

CREATE TABLE IF NOT EXISTS assessment_answers (
  session_id TEXT NOT NULL REFERENCES assessment_sessions(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES assessment_questions(id),
  selected_option_id TEXT REFERENCES assessment_options(id) ON DELETE SET NULL,
  is_correct INTEGER NOT NULL CHECK (is_correct IN (0,1)),
  PRIMARY KEY (session_id, question_id)
) STRICT;

CREATE TABLE IF NOT EXISTS skill_indicators (
  id TEXT PRIMARY KEY,
  indicator_name TEXT NOT NULL,
  description TEXT NOT NULL,
  max_scale INTEGER NOT NULL CHECK (max_scale BETWEEN 2 AND 10),
  scale_labels TEXT NOT NULL CHECK (json_valid(scale_labels)),
  order_number INTEGER NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1))
) STRICT;

CREATE TABLE IF NOT EXISTS skill_assessments (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  facilitator_id TEXT NOT NULL REFERENCES profiles(id),
  total_score INTEGER NOT NULL,
  notes TEXT NOT NULL,
  assessed_at TEXT NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS idx_skill_participant ON skill_assessments(participant_id, assessed_at DESC);

CREATE TABLE IF NOT EXISTS skill_assessment_items (
  assessment_id TEXT NOT NULL REFERENCES skill_assessments(id) ON DELETE CASCADE,
  indicator_id TEXT NOT NULL REFERENCES skill_indicators(id),
  indicator_name TEXT NOT NULL,
  score INTEGER NOT NULL,
  max_scale INTEGER NOT NULL,
  notes TEXT,
  PRIMARY KEY (assessment_id, indicator_id)
) STRICT;

CREATE TABLE IF NOT EXISTS food_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('karbohidrat','protein_hewani','protein_nabati','sayuran','buah_buahan')),
  image_url TEXT NOT NULL,
  description TEXT NOT NULL,
  default_portion_hint TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1))
) STRICT;

CREATE TABLE IF NOT EXISTS plate_evaluation_rules (
  id TEXT PRIMARY KEY,
  rule_name TEXT NOT NULL,
  required_categories TEXT NOT NULL CHECK (json_valid(required_categories)),
  min_categories_count INTEGER NOT NULL CHECK (min_categories_count BETWEEN 1 AND 5),
  feedback_template_success TEXT NOT NULL,
  feedback_template_incomplete TEXT NOT NULL,
  reference_note TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  updated_at TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS portion_guidelines (
  id TEXT PRIMARY KEY,
  toddler_age_group TEXT NOT NULL CHECK (toddler_age_group IN ('1-2_tahun','2-3_tahun','3-5_tahun')),
  category TEXT NOT NULL CHECK (category IN ('karbohidrat','protein_hewani','protein_nabati','sayuran','buah_buahan')),
  recommended_portion_text TEXT NOT NULL,
  reference_note TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  UNIQUE (toddler_age_group, category)
) STRICT;

CREATE TABLE IF NOT EXISTS meal_plans (
  id TEXT PRIMARY KEY,
  participant_id TEXT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  toddler_age_group TEXT NOT NULL CHECK (toddler_age_group IN ('1-2_tahun','2-3_tahun','3-5_tahun')),
  plan_name TEXT NOT NULL,
  updated_at TEXT NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS idx_plans_participant ON meal_plans(participant_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS meal_plan_items (
  id TEXT PRIMARY KEY,
  meal_plan_id TEXT NOT NULL REFERENCES meal_plans(id) ON DELETE CASCADE,
  meal_time TEXT NOT NULL CHECK (meal_time IN ('sarapan','selingan_pagi','makan_siang','selingan_sore','makan_malam')),
  food_item_id TEXT NOT NULL REFERENCES food_items(id),
  portion_description TEXT NOT NULL
) STRICT;
CREATE INDEX IF NOT EXISTS idx_meal_plan_items ON meal_plan_items(meal_plan_id);

CREATE TABLE IF NOT EXISTS educational_materials (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  source_reference TEXT NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 0 CHECK (is_published IN (0,1)),
  published_at TEXT
) STRICT;

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS illustrations (
  id TEXT PRIMARY KEY,
  content_type TEXT NOT NULL CHECK (content_type IN ('image/png','image/jpeg','image/webp')),
  bytes BLOB NOT NULL
) STRICT;
