ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS content_updated_at timestamptz;

-- Keep the existing updated_at trigger and track significant editorial edits separately.
CREATE OR REPLACE FUNCTION public.touch_post_content_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.content_updated_at := pg_catalog.now();
  ELSIF ROW(NEW.slug, NEW.title, NEW.subtitle, NEW.cover_image, NEW.category,
      NEW.tags, NEW.content, NEW.status, NEW.reflection_prompt, NEW.day_number,
      NEW.series_title, NEW.series_part, NEW.read_minutes, NEW.author_id, NEW.published_at)
    IS DISTINCT FROM ROW(OLD.slug, OLD.title, OLD.subtitle, OLD.cover_image, OLD.category,
      OLD.tags, OLD.content, OLD.status, OLD.reflection_prompt, OLD.day_number,
      OLD.series_title, OLD.series_part, OLD.read_minutes, OLD.author_id, OLD.published_at) THEN
    NEW.content_updated_at := pg_catalog.now();
  ELSE
    NEW.content_updated_at := OLD.content_updated_at;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER posts_content_touch
BEFORE INSERT OR UPDATE ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.touch_post_content_updated_at();

REVOKE EXECUTE ON FUNCTION public.touch_post_content_updated_at() FROM PUBLIC, anon, authenticated;
