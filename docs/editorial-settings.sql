CREATE TABLE public.editorial_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK(id),
  active_categories public.post_category[] NOT NULL DEFAULT ARRAY['stories','learning','ideas','people']::public.post_category[],
  featured_post_id uuid REFERENCES public.posts(id) ON DELETE SET NULL,
  show_newsletter boolean NOT NULL DEFAULT true,
  show_community boolean NOT NULL DEFAULT true,
  CHECK(cardinality(active_categories) BETWEEN 1 AND 7),
  CHECK(array_position(active_categories, NULL) IS NULL)
);
INSERT INTO public.editorial_settings(id) VALUES(true);
ALTER TABLE public.editorial_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.editorial_settings FROM public, anon, authenticated;
GRANT SELECT ON public.editorial_settings TO anon, authenticated;
GRANT UPDATE(active_categories,featured_post_id,show_newsletter,show_community) ON public.editorial_settings TO authenticated;
CREATE POLICY editorial_public_read ON public.editorial_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY editorial_admin_update ON public.editorial_settings FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=(SELECT auth.uid()) AND role='admin'))
WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=(SELECT auth.uid()) AND role='admin'));
