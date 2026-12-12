CREATE OR REPLACE FUNCTION public.admin_site_stats()
RETURNS TABLE (total_posts bigint, published_posts bigint, total_views bigint, open_reports bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
 SELECT (SELECT count(*) FROM public.posts),
        (SELECT count(*) FROM public.posts WHERE status = 'published'),
        (SELECT coalesce(sum(views),0)::bigint FROM public.posts),
        (SELECT count(*) FROM public.reports WHERE NOT resolved)
 WHERE public.has_role((SELECT auth.uid()), 'admin');
$$;
REVOKE ALL ON FUNCTION public.admin_site_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_site_stats() TO authenticated;
NOTIFY pgrst, 'reload schema';
