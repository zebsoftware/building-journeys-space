-- Proposed additive migration: retain existing likes rows and count triggers.
BEGIN;
ALTER TABLE public.likes ADD COLUMN reaction text NOT NULL DEFAULT 'loved';
ALTER TABLE public.likes ADD CONSTRAINT likes_reaction_valid CHECK (reaction IN ('loved','relatable','learned','inspired','thoughtful'));
REVOKE UPDATE ON public.likes FROM PUBLIC, anon, authenticated;
GRANT UPDATE (reaction) ON public.likes TO authenticated;
CREATE POLICY likes_update_own_reaction ON public.likes FOR UPDATE TO authenticated
USING (user_id = (SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.status = 'published'))
WITH CHECK (user_id = (SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.status = 'published'));
COMMIT;
