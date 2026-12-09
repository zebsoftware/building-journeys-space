-- Proposed migration; apply after author_follows is installed.
BEGIN;
CREATE INDEX IF NOT EXISTS posts_author_published_feed_idx
  ON public.posts (author_id, published_at DESC NULLS LAST, id DESC)
  WHERE status = 'published';

-- Invoker rights keep both post and follow row-level policies active.
-- Return only public post identifiers; clients fetch the existing summary projection.
CREATE FUNCTION public.following_feed_ids(page_offset integer DEFAULT 0, page_size integer DEFAULT 20)
RETURNS TABLE (post_id uuid)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$
  SELECT p.id
  FROM public.posts p
  JOIN public.author_follows f ON f.following_id = p.author_id
  WHERE f.follower_id = (SELECT auth.uid())
    AND p.status = 'published'
  ORDER BY p.published_at DESC NULLS LAST, p.id DESC
  OFFSET greatest(coalesce(page_offset, 0), 0)
  LIMIT least(greatest(coalesce(page_size, 20), 1), 50);
$$;
REVOKE ALL ON FUNCTION public.following_feed_ids(integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.following_feed_ids(integer, integer) TO authenticated;
COMMIT;
