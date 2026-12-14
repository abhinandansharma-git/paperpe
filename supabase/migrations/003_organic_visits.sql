-- Real-time website and subdomain organic visibility tracking
CREATE TABLE IF NOT EXISTS organic_visits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  host VARCHAR(120) NOT NULL,
  path VARCHAR(300) NOT NULL,
  referrer_source VARCHAR(60) NOT NULL DEFAULT 'direct',
  referrer_host VARCHAR(150),
  utm_source VARCHAR(100),
  utm_medium VARCHAR(100),
  utm_campaign VARCHAR(120),
  device_type VARCHAR(20) NOT NULL DEFAULT 'desktop',
  visitor_id VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_organic_visits_created_at ON organic_visits(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_organic_visits_host ON organic_visits(host);
CREATE INDEX IF NOT EXISTS idx_organic_visits_source ON organic_visits(referrer_source);

ALTER TABLE organic_visits ENABLE ROW LEVEL SECURITY;
