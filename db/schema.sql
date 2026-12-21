CREATE TABLE IF NOT EXISTS agencies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  niche TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  niche TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL,
  reason TEXT NOT NULL,
  reply TEXT NOT NULL,
  followup_draft TEXT NOT NULL,
  appointment_slot TEXT,
  appointment_status TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  agency_id TEXT REFERENCES agencies(id) ON DELETE SET NULL
);

ALTER TABLE leads ADD COLUMN IF NOT EXISTS agency_id TEXT REFERENCES agencies(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC);
CREATE INDEX IF NOT EXISTS leads_agency_id_idx ON leads (agency_id);
