-- Proposed; validate existing data before applying.
BEGIN;
ALTER TABLE public.comments ADD CONSTRAINT comments_body_length CHECK (char_length(btrim(body)) BETWEEN 1 AND 2000) NOT VALID;
ALTER TABLE public.comments ADD CONSTRAINT comments_post_id_id_unique UNIQUE (post_id,id);
ALTER TABLE public.comments ADD CONSTRAINT comments_parent_same_post FOREIGN KEY (post_id,parent_id) REFERENCES public.comments(post_id,id) ON DELETE CASCADE NOT VALID;
ALTER TABLE public.comments ADD CONSTRAINT comments_not_self_parent CHECK (parent_id IS DISTINCT FROM id) NOT VALID;
CREATE INDEX comments_parent_idx ON public.comments(parent_id);
REVOKE INSERT, UPDATE ON public.comments FROM PUBLIC, anon, authenticated;
GRANT INSERT (post_id,author_id,parent_id,body) ON public.comments TO authenticated;

-- Restrict new report submissions to one public target and an allowed reason.
-- Existing reports are preserved; unique partial indexes require duplicate preflight.
ALTER TABLE public.reports ADD CONSTRAINT reports_one_target CHECK (num_nonnulls(post_id,comment_id)=1) NOT VALID;
ALTER TABLE public.reports ADD CONSTRAINT reports_reason_length CHECK (char_length(btrim(reason)) BETWEEN 1 AND 500) NOT VALID;
REVOKE INSERT, UPDATE ON public.reports FROM PUBLIC, anon, authenticated;
GRANT INSERT (reporter_id,post_id,comment_id,reason) ON public.reports TO authenticated;
GRANT UPDATE (resolved) ON public.reports TO authenticated;
DROP POLICY reports_insert_own ON public.reports;
CREATE POLICY reports_insert_own ON public.reports FOR INSERT TO authenticated WITH CHECK (
  reporter_id = (SELECT auth.uid()) AND NOT resolved
  AND (
    (comment_id IS NULL AND EXISTS (SELECT 1 FROM public.posts p WHERE p.id = reports.post_id AND p.status='published'))
    OR (post_id IS NULL AND EXISTS (SELECT 1 FROM public.comments c JOIN public.posts p ON p.id=c.post_id WHERE c.id=reports.comment_id AND p.status='published'))
  )
);
CREATE UNIQUE INDEX reports_open_post_unique ON public.reports(reporter_id,post_id) WHERE NOT resolved AND post_id IS NOT NULL;
CREATE UNIQUE INDEX reports_open_comment_unique ON public.reports(reporter_id,comment_id) WHERE NOT resolved AND comment_id IS NOT NULL;
COMMIT;
