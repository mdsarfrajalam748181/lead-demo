CREATE TABLE IF NOT EXISTS agencies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  niche TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  booking_url TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE agencies ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE agencies ADD COLUMN IF NOT EXISTS booking_url TEXT;
ALTER TABLE agencies ADD COLUMN IF NOT EXISTS logo_url TEXT;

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
  appointment_at TIMESTAMPTZ,
  appointment_status TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  agency_id TEXT REFERENCES agencies(id) ON DELETE SET NULL,
  pipeline_status TEXT NOT NULL DEFAULT 'New'
);

ALTER TABLE leads ADD COLUMN IF NOT EXISTS agency_id TEXT REFERENCES agencies(id) ON DELETE SET NULL;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS pipeline_status TEXT NOT NULL DEFAULT 'New';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS appointment_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC);
CREATE INDEX IF NOT EXISTS leads_agency_id_idx ON leads (agency_id);
