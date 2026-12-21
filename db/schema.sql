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
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC);
