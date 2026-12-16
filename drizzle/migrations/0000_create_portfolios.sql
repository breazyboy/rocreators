CREATE TABLE public.portfolios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  handle text NOT NULL UNIQUE CHECK (handle ~ '^[a-z0-9_]{3,24}$'),
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 60),
  headline text NOT NULL DEFAULT '' CHECK (char_length(headline) <= 120),
  specialties text[] NOT NULL DEFAULT '{}',
  bio text NOT NULL DEFAULT '' CHECK (char_length(bio) <= 4000),
  experience text NOT NULL DEFAULT '' CHECK (char_length(experience) <= 4000),
  location text NOT NULL DEFAULT '' CHECK (char_length(location) <= 80),
  avatar_url text,
  skills text[] NOT NULL DEFAULT '{}',
  socials jsonb NOT NULL DEFAULT '{}'::jsonb,
  open_to_work boolean NOT NULL DEFAULT true,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX portfolios_published_created_idx ON public.portfolios (published, created_at DESC, id);
CREATE INDEX portfolios_specialties_idx ON public.portfolios USING gin (specialties);

CREATE TABLE public.portfolio_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  portfolio_id uuid NOT NULL REFERENCES public.portfolios(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 100),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 2000),
  role text NOT NULL DEFAULT '' CHECK (char_length(role) <= 80),
  link_url text,
  image_url text,
  video_url text,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX portfolio_projects_portfolio_idx ON public.portfolio_projects (portfolio_id, position, created_at);
CREATE INDEX portfolio_projects_user_idx ON public.portfolio_projects (user_id);

GRANT SELECT ON public.portfolios, public.portfolio_projects TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.portfolios, public.portfolio_projects TO authenticated;
GRANT ALL ON public.portfolios, public.portfolio_projects TO service_role;

ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read published portfolios" ON public.portfolios
  FOR SELECT TO anon USING (published);
CREATE POLICY "Members read published or own portfolios" ON public.portfolios
  FOR SELECT TO authenticated USING (published OR user_id = (select auth.uid()));
CREATE POLICY "Members create own portfolio" ON public.portfolios
  FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Members update own portfolio" ON public.portfolios
  FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Members delete own portfolio" ON public.portfolios
  FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE POLICY "Public can read projects of published portfolios" ON public.portfolio_projects
  FOR SELECT TO anon USING (portfolio_id IN (SELECT id FROM public.portfolios WHERE published));
CREATE POLICY "Members read published or own projects" ON public.portfolio_projects
  FOR SELECT TO authenticated USING (
    user_id = (select auth.uid())
    OR portfolio_id IN (SELECT id FROM public.portfolios WHERE published)
  );
CREATE POLICY "Members create own projects" ON public.portfolio_projects
  FOR INSERT TO authenticated WITH CHECK (
    user_id = (select auth.uid())
    AND portfolio_id IN (SELECT id FROM public.portfolios WHERE user_id = (select auth.uid()))
  );
CREATE POLICY "Members update own projects" ON public.portfolio_projects
  FOR UPDATE TO authenticated USING (user_id = (select auth.uid()))
  WITH CHECK (
    user_id = (select auth.uid())
    AND portfolio_id IN (SELECT id FROM public.portfolios WHERE user_id = (select auth.uid()))
  );
CREATE POLICY "Members delete own projects" ON public.portfolio_projects
  FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
CREATE TRIGGER portfolios_set_updated_at BEFORE UPDATE ON public.portfolios
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE VIEW public.leaderboard WITH (security_invoker = true) AS
SELECT
  p.id,
  p.handle,
  p.display_name,
  p.headline,
  p.avatar_url,
  p.specialties,
  p.created_at,
  COALESCE(pr.project_count, 0)::int AS project_count,
  (
    100
    + LEAST(COALESCE(pr.project_count, 0), 12) * 50
    + LEAST(COALESCE(array_length(p.skills, 1), 0), 10) * 10
    + CASE WHEN char_length(p.bio) >= 80 THEN 40 ELSE 0 END
    + CASE WHEN char_length(p.experience) >= 80 THEN 40 ELSE 0 END
    + CASE WHEN p.avatar_url IS NOT NULL THEN 30 ELSE 0 END
    + CASE WHEN p.socials <> '{}'::jsonb THEN 20 ELSE 0 END
  )::int AS points
FROM public.portfolios p
LEFT JOIN (
  SELECT portfolio_id, count(*) AS project_count
  FROM public.portfolio_projects GROUP BY portfolio_id
) pr ON pr.portfolio_id = p.id
WHERE p.published;
GRANT SELECT ON public.leaderboard TO anon, authenticated, service_role;

CREATE POLICY "Members upload to own media folder" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'portfolio-media' AND (storage.foldername(name))[1] = (select auth.uid())::text
  );
CREATE POLICY "Members update own media" ON storage.objects
  FOR UPDATE TO authenticated USING (
    bucket_id = 'portfolio-media' AND (storage.foldername(name))[1] = (select auth.uid())::text
  ) WITH CHECK (
    bucket_id = 'portfolio-media' AND (storage.foldername(name))[1] = (select auth.uid())::text
  );
CREATE POLICY "Members delete own media" ON storage.objects
  FOR DELETE TO authenticated USING (
    bucket_id = 'portfolio-media' AND (storage.foldername(name))[1] = (select auth.uid())::text
  );