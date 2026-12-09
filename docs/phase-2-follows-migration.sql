-- Proposed migration. Apply only after profile migration and integration review.
BEGIN;
CREATE TABLE public.author_follows (
  follower_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  following_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, following_id),
  CHECK (follower_id <> following_id)
);
CREATE INDEX author_follows_following_idx ON public.author_follows(following_id);
ALTER TABLE public.author_follows ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.author_follows FROM PUBLIC, anon, authenticated;
GRANT SELECT, DELETE ON public.author_follows TO authenticated;
GRANT INSERT (follower_id, following_id) ON public.author_follows TO authenticated;
CREATE POLICY follows_select_own ON public.author_follows FOR SELECT TO authenticated USING (follower_id = (SELECT auth.uid()));
CREATE POLICY follows_insert_own ON public.author_follows FOR INSERT TO authenticated WITH CHECK (follower_id = (SELECT auth.uid()));
CREATE POLICY follows_delete_own ON public.author_follows FOR DELETE TO authenticated USING (follower_id = (SELECT auth.uid()));

-- Counts only; no follower identities are exposed. The narrow aggregate is deliberately
-- privileged because RLS hides other members' relationship rows.
CREATE FUNCTION public.author_public_stats(target_id uuid)
RETURNS TABLE (followers bigint, following bigint, published bigint, likes bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT
    (SELECT count(*) FROM public.author_follows f WHERE f.following_id = target_id),
    (SELECT count(*) FROM public.author_follows f WHERE f.follower_id = target_id),
    (SELECT count(*) FROM public.posts p WHERE p.author_id = target_id AND p.status = 'published'),
    (SELECT coalesce(sum(p.like_count), 0)::bigint FROM public.posts p WHERE p.author_id = target_id AND p.status = 'published')
  WHERE EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = target_id);
$$;
REVOKE ALL ON FUNCTION public.author_public_stats(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.author_public_stats(uuid) TO anon, authenticated;
COMMIT;
