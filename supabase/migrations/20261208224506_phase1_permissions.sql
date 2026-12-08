-- Phase 1: additive permission hardening; no content deletion.
BEGIN;
REVOKE INSERT, UPDATE ON public.posts FROM PUBLIC, anon, authenticated;
GRANT INSERT (author_id, slug, title, subtitle, cover_image, category, tags,
  content, status, reflection_prompt, day_number, read_minutes, published_at)
  ON public.posts TO authenticated;
GRANT UPDATE (title, subtitle, cover_image, category, tags,
  content, status, reflection_prompt, day_number, read_minutes, published_at)
  ON public.posts TO authenticated;

DROP POLICY IF EXISTS comments_public_read ON public.comments;
CREATE POLICY comments_visible_post_read ON public.comments FOR SELECT
USING (EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.status = 'published'));
DROP POLICY IF EXISTS comments_insert_own ON public.comments;
CREATE POLICY comments_insert_own ON public.comments FOR INSERT TO authenticated
WITH CHECK (auth.uid() = author_id AND EXISTS
  (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.status = 'published'));

DROP POLICY IF EXISTS likes_public_read ON public.likes;
CREATE POLICY likes_read_own ON public.likes FOR SELECT TO authenticated
USING (auth.uid() = user_id AND EXISTS
  (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.status = 'published'));
DROP POLICY IF EXISTS likes_insert_own ON public.likes;
CREATE POLICY likes_insert_own ON public.likes FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id AND EXISTS
  (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.status = 'published'));

DROP POLICY IF EXISTS bookmarks_own ON public.bookmarks;
CREATE POLICY bookmarks_read_own ON public.bookmarks FOR SELECT TO authenticated
USING (auth.uid() = user_id AND EXISTS
  (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.status = 'published'));
CREATE POLICY bookmarks_insert_own ON public.bookmarks FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id AND EXISTS
  (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.status = 'published'));
CREATE POLICY bookmarks_delete_own ON public.bookmarks FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- Preserve existing moderation access without making drafts public.
CREATE POLICY comments_admin_read ON public.comments FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
COMMIT;
