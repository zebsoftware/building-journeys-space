-- Proposed migration; not applied to production.
BEGIN;
ALTER TABLE public.profiles ADD COLUMN cover_url text, ADD COLUMN interests public.post_category[] NOT NULL DEFAULT '{}';
ALTER TABLE public.profiles ADD CONSTRAINT profile_interest_limit CHECK (cardinality(interests) <= 7 AND array_position(interests, NULL) IS NULL);
ALTER TABLE public.profiles ADD CONSTRAINT profile_cover_url_shape CHECK (cover_url IS NULL OR (length(cover_url) <= 2048 AND cover_url ~ ('^https://ygqonurswpnwwqxfbjpq[.]supabase[.]co/storage/v1/object/public/profile-covers/' || id::text || '/[a-f0-9-]+[.](jpg|png|webp)
INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types) VALUES ('profile-covers','profile-covers',true,5242880,ARRAY['image/jpeg','image/png','image/webp']);
CREATE POLICY profile_covers_insert_own ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'profile-covers' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
GRANT SELECT (cover_url, interests) ON public.profiles TO anon, authenticated;
GRANT UPDATE (cover_url, interests) ON public.profiles TO authenticated;
COMMIT;
)));
INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types) VALUES ('profile-covers','profile-covers',true,5242880,ARRAY['image/jpeg','image/png','image/webp']);
CREATE POLICY profile_covers_insert_own ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'profile-covers' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
GRANT SELECT (cover_url, interests) ON public.profiles TO anon, authenticated;
GRANT UPDATE (cover_url, interests) ON public.profiles TO authenticated;
COMMIT;
