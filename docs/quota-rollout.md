# Persistent traffic controls rollout

Apply persistent-traffic-quotas.sql before deploying this PR. Verify service role execution and anon/authenticated denial. After production deployment and a successful view endpoint smoke test, revoke legacy public view RPC execution:
REVOKE EXECUTE ON FUNCTION public.increment_post_views(text) FROM PUBLIC, anon, authenticated;

Limits: 50 confirmation reservations per UTC day (NEWSLETTER_DAILY_LIMIT), one per address per rolling hour, three subscription attempts per platform IP per clock hour, five admin test emails and ten drafts per clock hour. Qualified views: one per IP/article per fixed 30-minute bucket, 30 per IP/hour and 5000 global attempts/hour. Shared IPs may undercount; this is abuse mitigation not unique readership. Provider failures consume reservations intentionally. No authentication email limits are affected.

Quota rows contain HMAC identifiers, not raw IPs. Schedule daily deletion of application_quota rows older than two days using Supabase Cron if available. The old RPC is retained until deployment verification to avoid breaking the live site. The browser timer is not proof of reading. Configure edge firewall independently to block abusive traffic before database work.

Public summary cache remains bounded by TTL; immediate cross-instance invalidation is not implemented. Private HTML and article bodies remain no-store. No real email is sent by migration or tests.
