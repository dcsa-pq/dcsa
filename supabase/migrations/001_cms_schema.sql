-- DCSA Parañaque Integrated Admin CMS Schema, RLS Policies, and Storage Setup
-- Run once in Supabase Dashboard -> SQL Editor (or via Supabase migrations).

-- ---------------------------------------------------------------------------
-- 1. Tables & Indexes
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  display_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.news_articles (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  category text NOT NULL CHECK (
    category IN ('BSIT', 'Senior High', 'Basic Education', 'Campus Notices')
  ),
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  published_label text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  summary text NOT NULL,
  image_url text NOT NULL,
  image_alt text NOT NULL,
  image_contain boolean NOT NULL DEFAULT false,
  source_url text,
  paragraphs jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(paragraphs) = 'array'),
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_news_status_sort
  ON public.news_articles (status, sort_order, created_at DESC);

CREATE TABLE IF NOT EXISTS public.campus_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug_key text NOT NULL UNIQUE,
  month text NOT NULL,
  day text NOT NULL,
  title text NOT NULL,
  time_label text NOT NULL,
  location text NOT NULL,
  category text NOT NULL,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  sort_order integer NOT NULL DEFAULT 0,
  is_sample boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_status_sort
  ON public.campus_events (status, sort_order);

CREATE TABLE IF NOT EXISTS public.staff_members (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  role text NOT NULL,
  group_type text NOT NULL CHECK (
    group_type IN ('administration', 'coordinators', 'faculty')
  ),
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_staff_active_group_sort
  ON public.staff_members (is_active, group_type, sort_order);

CREATE TABLE IF NOT EXISTS public.site_sections (
  section_key text PRIMARY KEY CHECK (
    section_key IN ('campus_profile', 'admissions_config', 'academics_config', 'campus_life_config')
  ),
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_site_sections_updated_by
  ON public.site_sections (updated_by);

-- Keep updated_at current on row updates using SECURITY INVOKER with pinned search_path.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = pg_catalog.now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_news_articles_updated_at ON public.news_articles;
CREATE TRIGGER trg_news_articles_updated_at
  BEFORE UPDATE ON public.news_articles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_campus_events_updated_at ON public.campus_events;
CREATE TRIGGER trg_campus_events_updated_at
  BEFORE UPDATE ON public.campus_events
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_staff_members_updated_at ON public.staff_members;
CREATE TRIGGER trg_staff_members_updated_at
  BEFORE UPDATE ON public.staff_members
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_site_sections_updated_at ON public.site_sections;
CREATE TRIGGER trg_site_sections_updated_at
  BEFORE UPDATE ON public.site_sections
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. Explicit Schema & Table Privileges for Supabase Data API (Opt-In Grants)
-- ---------------------------------------------------------------------------

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

REVOKE ALL ON TABLE public.admin_users FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.admin_users TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.admin_users TO service_role;

REVOKE ALL ON TABLE public.news_articles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.news_articles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.news_articles TO authenticated, service_role;

REVOKE ALL ON TABLE public.campus_events FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.campus_events TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.campus_events TO authenticated, service_role;

REVOKE ALL ON TABLE public.staff_members FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.staff_members TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.staff_members TO authenticated, service_role;

REVOKE ALL ON TABLE public.site_sections FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.site_sections TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.site_sections TO authenticated, service_role;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 3. Row-Level Security (SECURITY INVOKER policies)
-- ---------------------------------------------------------------------------

-- public.admin_users: signed-in users can read only their own row; mutations via service role only.
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can read own admin row" ON public.admin_users;
CREATE POLICY "Authenticated users can read own admin row"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- public.news_articles
ALTER TABLE public.news_articles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published news articles" ON public.news_articles;
CREATE POLICY "Public can read published news articles"
  ON public.news_articles
  FOR SELECT
  TO anon
  USING (status = 'published');

DROP POLICY IF EXISTS "Authenticated read published and admins read all news" ON public.news_articles;
CREATE POLICY "Authenticated read published and admins read all news"
  ON public.news_articles
  FOR SELECT
  TO authenticated
  USING (
    status = 'published'
    OR EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admins can insert news articles" ON public.news_articles;
CREATE POLICY "Admins can insert news articles"
  ON public.news_articles
  FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can update news articles" ON public.news_articles;
CREATE POLICY "Admins can update news articles"
  ON public.news_articles
  FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can delete news articles" ON public.news_articles;
CREATE POLICY "Admins can delete news articles"
  ON public.news_articles
  FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));

-- public.campus_events
ALTER TABLE public.campus_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published campus events" ON public.campus_events;
CREATE POLICY "Public can read published campus events"
  ON public.campus_events
  FOR SELECT
  TO anon
  USING (status = 'published');

DROP POLICY IF EXISTS "Authenticated read published and admins read all events" ON public.campus_events;
CREATE POLICY "Authenticated read published and admins read all events"
  ON public.campus_events
  FOR SELECT
  TO authenticated
  USING (
    status = 'published'
    OR EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admins can insert campus events" ON public.campus_events;
CREATE POLICY "Admins can insert campus events"
  ON public.campus_events
  FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can update campus events" ON public.campus_events;
CREATE POLICY "Admins can update campus events"
  ON public.campus_events
  FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can delete campus events" ON public.campus_events;
CREATE POLICY "Admins can delete campus events"
  ON public.campus_events
  FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));

-- public.staff_members
ALTER TABLE public.staff_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read active staff members" ON public.staff_members;
CREATE POLICY "Public can read active staff members"
  ON public.staff_members
  FOR SELECT
  TO anon
  USING (is_active = true);

DROP POLICY IF EXISTS "Authenticated read active and admins read all staff" ON public.staff_members;
CREATE POLICY "Authenticated read active and admins read all staff"
  ON public.staff_members
  FOR SELECT
  TO authenticated
  USING (
    is_active = true
    OR EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admins can insert staff members" ON public.staff_members;
CREATE POLICY "Admins can insert staff members"
  ON public.staff_members
  FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can update staff members" ON public.staff_members;
CREATE POLICY "Admins can update staff members"
  ON public.staff_members
  FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can delete staff members" ON public.staff_members;
CREATE POLICY "Admins can delete staff members"
  ON public.staff_members
  FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));

-- public.site_sections
ALTER TABLE public.site_sections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public and authenticated can read site sections" ON public.site_sections;
CREATE POLICY "Public and authenticated can read site sections"
  ON public.site_sections
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can insert site sections" ON public.site_sections;
CREATE POLICY "Admins can insert site sections"
  ON public.site_sections
  FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can update site sections" ON public.site_sections;
CREATE POLICY "Admins can update site sections"
  ON public.site_sections
  FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));

DROP POLICY IF EXISTS "Admins can delete site sections" ON public.site_sections;
CREATE POLICY "Admins can delete site sections"
  ON public.site_sections
  FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid())));

-- ---------------------------------------------------------------------------
-- 4. Storage Bucket (campus-media) & Object Policies
-- ---------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'campus-media',
  'campus-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Covers public asset reads (anon) and authenticated reads needed for Storage upserts.
DROP POLICY IF EXISTS "Public and authenticated can read campus media" ON storage.objects;
CREATE POLICY "Public and authenticated can read campus media"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'campus-media');

DROP POLICY IF EXISTS "Admins can upload campus media" ON storage.objects;
CREATE POLICY "Admins can upload campus media"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'campus-media'
    AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admins can update campus media" ON storage.objects;
CREATE POLICY "Admins can update campus media"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'campus-media'
    AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  )
  WITH CHECK (
    bucket_id = 'campus-media'
    AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Admins can delete campus media" ON storage.objects;
CREATE POLICY "Admins can delete campus media"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'campus-media'
    AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = (SELECT auth.uid()))
  );
