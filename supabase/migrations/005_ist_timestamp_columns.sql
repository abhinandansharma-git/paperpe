-- Add stored IST (Asia/Kolkata) timestamp columns alongside UTC created_at/posted_at/closed_at
-- Existing app code continues using UTC TIMESTAMPTZ columns unchanged.

ALTER TABLE IF EXISTS public.profiles
  ADD COLUMN IF NOT EXISTS created_at_ist TIMESTAMP
  GENERATED ALWAYS AS (created_at AT TIME ZONE 'Asia/Kolkata') STORED;

ALTER TABLE IF EXISTS public.users
  ADD COLUMN IF NOT EXISTS created_at_ist TIMESTAMP
  GENERATED ALWAYS AS (created_at AT TIME ZONE 'Asia/Kolkata') STORED;

ALTER TABLE IF EXISTS public.paper_trades
  ADD COLUMN IF NOT EXISTS created_at_ist TIMESTAMP
  GENERATED ALWAYS AS (created_at AT TIME ZONE 'Asia/Kolkata') STORED,
  ADD COLUMN IF NOT EXISTS closed_at_ist TIMESTAMP
  GENERATED ALWAYS AS (closed_at AT TIME ZONE 'Asia/Kolkata') STORED;

ALTER TABLE IF EXISTS public.orders
  ADD COLUMN IF NOT EXISTS created_at_ist TIMESTAMP
  GENERATED ALWAYS AS (created_at AT TIME ZONE 'Asia/Kolkata') STORED;

ALTER TABLE IF EXISTS public.social_posts
  ADD COLUMN IF NOT EXISTS posted_at_ist TIMESTAMP
  GENERATED ALWAYS AS (posted_at AT TIME ZONE 'Asia/Kolkata') STORED;

ALTER TABLE IF EXISTS public.waitlist
  ADD COLUMN IF NOT EXISTS created_at_ist TIMESTAMP
  GENERATED ALWAYS AS (created_at AT TIME ZONE 'Asia/Kolkata') STORED;
