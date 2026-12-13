-- Service-role-only atomic quotas; no direct visitor access.
CREATE TABLE IF NOT EXISTS public.application_quota (
  scope text NOT NULL,
  bucket timestamptz NOT NULL,
  used integer NOT NULL CHECK (used > 0),
  PRIMARY KEY (scope, bucket)
);
ALTER TABLE public.application_quota ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.application_quota FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.application_quota TO service_role;

CREATE OR REPLACE FUNCTION public.claim_application_quota(p_scope text, p_bucket timestamptz, p_limit integer)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE accepted integer;
BEGIN
  IF p_limit NOT BETWEEN 1 AND 100000 OR length(p_scope) NOT BETWEEN 1 AND 200
     OR p_bucket < now() - interval '1 day' OR p_bucket > now() THEN RETURN false; END IF;
  INSERT INTO public.application_quota AS q(scope,bucket,used)
  VALUES (p_scope,p_bucket,1)
  ON CONFLICT (scope,bucket) DO UPDATE SET used=q.used+1 WHERE q.used<p_limit
  RETURNING used INTO accepted;
  RETURN accepted IS NOT NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.claim_application_quota(text,timestamptz,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_application_quota(text,timestamptz,integer) TO service_role;

CREATE OR REPLACE FUNCTION public.claim_newsletter_confirmation(p_email text,p_hash text,p_limit integer)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE accepted text;
BEGIN
  -- Serialize per-address claims and budget decisions; no provider send occurs inside SQL.
  PERFORM pg_advisory_xact_lock(hashtextextended(p_email, 137));
  IF EXISTS (SELECT 1 FROM public.newsletter_subscribers WHERE email=p_email
      AND (status='confirmed' OR requested_at>now()-interval '1 hour')) THEN RETURN false; END IF;
  IF NOT public.claim_application_quota('newsletter-confirmation',date_trunc('day',now(),'UTC'),p_limit)
      THEN RETURN false; END IF;
  INSERT INTO public.newsletter_subscribers AS s(email,status,token_hash,consent_at,requested_at,confirmed_at,synced_at)
  VALUES(p_email,'pending',p_hash,now(),now(),NULL,NULL)
  ON CONFLICT(email) DO UPDATE SET status='pending',token_hash=excluded.token_hash,
    consent_at=excluded.consent_at,requested_at=excluded.requested_at,confirmed_at=NULL,synced_at=NULL
  WHERE s.status<>'confirmed' AND s.requested_at<=now()-interval '1 hour'
  RETURNING email INTO accepted;
  RETURN accepted IS NOT NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.claim_newsletter_confirmation(text,text,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_newsletter_confirmation(text,text,integer) TO service_role;

CREATE OR REPLACE FUNCTION public.record_qualified_view(p_slug text,p_visitor text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  IF length(p_slug) NOT BETWEEN 1 AND 160 OR p_visitor !~ '^[a-f0-9]{64}$' THEN RETURN false; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.posts WHERE slug=p_slug AND status='published') THEN RETURN false; END IF;
  IF NOT public.claim_application_quota('view-global',date_trunc('hour',now(),'UTC'),5000) THEN RETURN false; END IF;
  IF NOT public.claim_application_quota('view:'||p_visitor,date_trunc('hour',now(),'UTC'),30) THEN RETURN false; END IF;
  IF NOT public.claim_application_quota('article:'||p_visitor||':'||md5(p_slug),date_bin(interval '30 minutes',now(),timestamptz '2000-01-01'),1) THEN RETURN false; END IF;
  UPDATE public.posts SET views=views+1 WHERE slug=p_slug AND status='published';
  RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION public.record_qualified_view(text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_qualified_view(text,text) TO service_role;
NOTIFY pgrst, 'reload schema';
