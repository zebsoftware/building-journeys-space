CREATE TABLE public.newsletter_subscribers (
 email text PRIMARY KEY CHECK (length(email) BETWEEN 3 AND 254 AND email=lower(trim(email)) AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','unsubscribed')),
 token_hash text NOT NULL UNIQUE CHECK(length(token_hash)=64),
 consent_at timestamptz NOT NULL DEFAULT now(),
 requested_at timestamptz NOT NULL DEFAULT now(),
 confirmed_at timestamptz,
 synced_at timestamptz
);
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.newsletter_subscribers FROM public, anon, authenticated;
GRANT SELECT(email,status,consent_at,requested_at,confirmed_at,synced_at) ON public.newsletter_subscribers TO authenticated;
GRANT ALL ON public.newsletter_subscribers TO service_role;
CREATE POLICY newsletter_admin_read ON public.newsletter_subscribers FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id=(SELECT auth.uid()) AND r.role='admin'));
