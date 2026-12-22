-- Add a category without altering existing post values or visibility.
ALTER TYPE public.post_category ADD VALUE IF NOT EXISTS 'technology';
ALTER TABLE public.editorial_settings DROP CONSTRAINT editorial_settings_active_categories_check, ADD CONSTRAINT editorial_settings_active_categories_check CHECK (cardinality(active_categories) >= 1 AND cardinality(active_categories) <= 8);
