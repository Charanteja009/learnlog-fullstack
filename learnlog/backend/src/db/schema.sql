-- ============================================================
-- LearnLog Database Schema
-- Run this in your Neon SQL editor to initialize the database
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Users ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  email       TEXT UNIQUE NOT NULL,
  password    TEXT NOT NULL,
  theme       TEXT NOT NULL DEFAULT 'dark',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Subjects ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subjects (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  icon        TEXT NOT NULL DEFAULT 'ti-folder',
  color       TEXT NOT NULL DEFAULT '#6c5ce7',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Subtopics ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subtopics (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id  UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  notes       TEXT NOT NULL DEFAULT '',
  key_points  JSONB NOT NULL DEFAULT '[]',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Entries ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS entries (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id       UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  subtopic_id      UUID REFERENCES subtopics(id) ON DELETE SET NULL,
  title            TEXT NOT NULL,
  type             TEXT NOT NULL DEFAULT 'question' CHECK (type IN ('question','concept','theory')),
  difficulty       TEXT NOT NULL DEFAULT 'medium'   CHECK (difficulty IN ('easy','medium','hard')),
  status           TEXT NOT NULL DEFAULT 'revisit'  CHECK (status IN ('revisit','solved','stuck')),
  hint             TEXT NOT NULL DEFAULT '',
  steps            JSONB NOT NULL DEFAULT '[]',
  key_points       JSONB NOT NULL DEFAULT '[]',
  tags             JSONB NOT NULL DEFAULT '[]',
  code             TEXT NOT NULL DEFAULT '',
  code_language    TEXT NOT NULL DEFAULT 'python',
  time_complexity  TEXT NOT NULL DEFAULT '',
  space_complexity TEXT NOT NULL DEFAULT '',
  source           TEXT NOT NULL DEFAULT '',
  needs_revision   BOOLEAN NOT NULL DEFAULT FALSE,
  review_at        TIMESTAMPTZ,
  review_count     INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Indexes ────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_subjects_user    ON subjects(user_id);
CREATE INDEX IF NOT EXISTS idx_subtopics_user   ON subtopics(user_id);
CREATE INDEX IF NOT EXISTS idx_subtopics_subj   ON subtopics(subject_id);
CREATE INDEX IF NOT EXISTS idx_entries_user     ON entries(user_id);
CREATE INDEX IF NOT EXISTS idx_entries_subj     ON entries(subject_id);
CREATE INDEX IF NOT EXISTS idx_entries_subtopic ON entries(subtopic_id);
CREATE INDEX IF NOT EXISTS idx_entries_revision ON entries(user_id, needs_revision);
CREATE INDEX IF NOT EXISTS idx_entries_review   ON entries(user_id, review_at);

-- ── Auto-update updated_at trigger ─────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_users_updated_at')
  THEN CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at(); END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_subjects_updated_at')
  THEN CREATE TRIGGER trg_subjects_updated_at BEFORE UPDATE ON subjects FOR EACH ROW EXECUTE FUNCTION update_updated_at(); END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_subtopics_updated_at')
  THEN CREATE TRIGGER trg_subtopics_updated_at BEFORE UPDATE ON subtopics FOR EACH ROW EXECUTE FUNCTION update_updated_at(); END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trg_entries_updated_at')
  THEN CREATE TRIGGER trg_entries_updated_at BEFORE UPDATE ON entries FOR EACH ROW EXECUTE FUNCTION update_updated_at(); END IF;
END $$;
