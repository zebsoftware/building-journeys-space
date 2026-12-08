-- Add enum values without renaming or rewriting any existing posts.
ALTER TYPE public.post_category ADD VALUE IF NOT EXISTS 'business';
ALTER TYPE public.post_category ADD VALUE IF NOT EXISTS 'people';
