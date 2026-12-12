ALTER TABLE public.posts ADD COLUMN series_title text, ADD COLUMN series_part integer;
ALTER TABLE public.posts ADD CONSTRAINT posts_series_pair CHECK (
  (series_title IS NULL AND series_part IS NULL) OR
  (series_title IS NOT NULL AND series_part IS NOT NULL AND
   length(btrim(series_title)) BETWEEN 1 AND 100 AND series_part BETWEEN 1 AND 1000)
);
CREATE UNIQUE INDEX posts_series_part_unique ON public.posts(author_id, lower(btrim(series_title)), series_part) WHERE series_title IS NOT NULL;
GRANT SELECT (series_title, series_part), INSERT (series_title, series_part), UPDATE (series_title, series_part) ON public.posts TO authenticated;
GRANT SELECT (series_title, series_part) ON public.posts TO anon;
