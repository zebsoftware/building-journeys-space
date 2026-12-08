-- Public listing sort indexes, additive and content-preserving.
CREATE INDEX IF NOT EXISTS posts_published_latest_idx ON public.posts (published_at DESC NULLS LAST) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS posts_published_category_likes_idx ON public.posts (category, like_count DESC) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS posts_published_category_comments_idx ON public.posts (category, comment_count DESC) WHERE status = 'published';
