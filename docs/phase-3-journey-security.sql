BEGIN;
-- Allow only the new journey fields needed by the timeline.
GRANT SELECT(journey_id,update_type,journey_entry_date) ON public.posts TO anon,authenticated;
GRANT INSERT(journey_id,update_type,journey_entry_date) ON public.posts TO authenticated;
CREATE POLICY journey_post_insert_guard ON public.posts AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (journey_id IS NULL OR EXISTS (SELECT 1 FROM public.journeys j WHERE j.id=journey_id AND j.author_id=(SELECT auth.uid()) AND j.status<>'archived' AND journey_entry_date>=j.start_date));
CREATE POLICY journey_post_update_guard ON public.posts AS RESTRICTIVE FOR UPDATE TO authenticated USING(journey_id IS NULL OR author_id=(SELECT auth.uid())) WITH CHECK(journey_id IS NULL OR EXISTS(SELECT 1 FROM public.journeys j WHERE j.id=journey_id AND j.author_id=(SELECT auth.uid()) AND j.status<>'archived' AND journey_entry_date>=j.start_date));
CREATE POLICY journey_post_delete_guard ON public.posts AS RESTRICTIVE FOR DELETE TO authenticated USING(journey_id IS NULL OR author_id=(SELECT auth.uid()));
-- Drafts must not be visible through an existing permissive admin policy.
DROP POLICY posts_journey_visibility ON public.posts;
CREATE POLICY posts_journey_visibility ON public.posts AS RESTRICTIVE FOR SELECT TO anon,authenticated USING(journey_id IS NULL OR (author_id=(SELECT auth.uid())) OR (status='published' AND EXISTS(SELECT 1 FROM public.journeys j WHERE j.id=journey_id AND j.visibility='public')));
-- Dedicated non-public storage; no shared public bucket for private updates.
INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types) VALUES ('journey-media','journey-media',false,5242880,ARRAY['image/jpeg','image/png','image/webp']);
CREATE POLICY journey_media_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK(bucket_id='journey-media' AND array_length(storage.foldername(name),1)=2 AND (storage.foldername(name))[1]=(SELECT auth.uid())::text AND EXISTS(SELECT 1 FROM public.journeys j WHERE j.id::text=(storage.foldername(name))[2] AND j.author_id=(SELECT auth.uid()) AND j.status<>'archived'));
CREATE POLICY journey_media_owner_read ON storage.objects FOR SELECT TO authenticated USING(bucket_id='journey-media' AND (storage.foldername(name))[1]=(SELECT auth.uid())::text AND EXISTS(SELECT 1 FROM public.journeys j WHERE j.id::text=(storage.foldername(name))[2] AND j.author_id=(SELECT auth.uid())));
CREATE POLICY journey_media_owner_delete ON storage.objects FOR DELETE TO authenticated USING(bucket_id='journey-media' AND (storage.foldername(name))[1]=(SELECT auth.uid())::text AND EXISTS(SELECT 1 FROM public.journeys j WHERE j.id::text=(storage.foldername(name))[2] AND j.author_id=(SELECT auth.uid())));
COMMIT;
