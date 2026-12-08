# Production migration reconciliation
Production project The Founder1 (ygqonurswpnwwqxfbjpq). User authorized direct production work without backup or staging.
The five Phase 1 filenames use the actual server-assigned migration versions:
- 20261208224506 phase1_permissions (formerly 20261209030000)
- 20261208224523 phase1_categories (formerly 20261209031000)
- 20261208224532 phase1_post_media (formerly 20261209032000)
- 20261208224545 phase1_listing_indexes (formerly 20261209033000)
- 20261208224711 phase1_least_privilege
All five applied and checked. Existing counts 3 posts, 3 profiles, 3 published, zero likes/comments/bookmarks/reports.
The two August baseline migrations were never recorded in production; existing schema was imported separately. Do NOT replay baseline/seed SQL or run an unconditional db push. Full baseline history repair requires an independently verified schema comparison, including triggers and imported storage policies. This commit reconciles the five Phase 1 migrations only, not the original baseline.
The public view-count RPC intentionally remains executable by anon and authenticated; abuse throttling remains outstanding. Leaked-password protection remains disabled and requires dashboard/plan review. Public media uploads are not private drafts. Browser and real-user auth tests remain required. No eBay project changes, no main merge.

## Production repository port
The deployed repository is zebsoftware/building-journeys-space. The five Phase 1 migrations were previously applied to the shared production database; this transfer records them only. Do not replay them or the four older baseline migrations. The older Journey migration history requires independent verification. Account cleanup occurred after the original migration verification: one retained administrator/profile, three published articles and four retained media objects. No account cleanup SQL belongs in a reusable schema migration.
