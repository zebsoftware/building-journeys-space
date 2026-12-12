# Traffic and cost controls

This patch uses no new paid infrastructure. It reduces client refetches, optimizes compatible images before uploading (GIFs preserved), bounds the warm-instance public summary cache, avoids related-post reads for drafts, and delays/deduplicates normal browser view increments. Browser view deduplication is not bot enforcement. Public article bodies and personalized HTML retain existing no-store behavior; nonce-based CSP is not weakened. Public summaries may be stale for up to one minute, and sitemap for up to ten minutes. No deletion of existing images or articles.

Manual dashboard tasks:
- Vercel Firewall: monitor traffic first, then challenge or rate-limit abusive newsletter POSTs and suspicious requests; do not block verified search crawlers. Enable spend alerts and check plan-specific limits.
- Supabase Auth: configure CAPTCHA and signup/recovery limits; enable leaked-password protection if supported. Direct Supabase API requests bypass Vercel Firewall.
- Resend: configure signed unsubscribe webhook and suppress bounces/complaints; review transactional and marketing quota and overage settings; use weekly digest only.
- Measure origin reads, egress, storage, function executions and email deliveries before/after. Do not assume a fixed cost savings.
- For globally enforced newsletter quotas and view-abuse protection use the server/database migration in the next security patch. Do not treat an in-memory cache as a globally enforced rate limit.
