-- Security hardening: block public anon access to internal social automation logs and product file paths

ALTER TABLE IF EXISTS public.social_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view active products" ON public.products;

-- Re-allow public catalog metadata only without file_url by revoking file_url column access if public reads are ever added;
-- server routes use SUPABASE_SERVICE_ROLE_KEY which bypasses RLS.
REVOKE ALL ON public.social_posts FROM anon, authenticated;
REVOKE SELECT (file_url) ON public.products FROM anon, authenticated;
