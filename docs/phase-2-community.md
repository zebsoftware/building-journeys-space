# Phase 2 — Community foundation

1. Profile redesign and separation of published writing from owner-only drafts.
2. Profile interests and cover images, with validated ownership and upload rules.
3. Author follows, private relationship records and public aggregate counts.
4. Following feed with published-only pagination.
5. Five reactions, one per member/post; migrate legacy likes without losing totals.
6. Threaded discussion, reporting and moderation.
7. Regression checks, migration review and release.

No production schema changes in milestone 1. Existing public author URLs are preserved. Profile counts currently describe loaded posts, not an exact database aggregate; replace with verified aggregate queries in the follows milestone. Do not expose draft counts to visitors. Review public username privacy before changing handles. Update privacy notice when new data collection is enabled.
