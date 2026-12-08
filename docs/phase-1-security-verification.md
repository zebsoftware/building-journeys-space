# Phase 1 security release gate
Changes are not production-verified. Do not merge or migrate until these checks pass in staging.

- Run bun install --frozen-lockfile, bun test, bunx tsc --noEmit, bun run build.
- Browser regression: publish permitted headings, lists, quotes, poems, images and links. Check that script, iframe, SVG, event attributes, javascript links, data URLs, forms and malformed nested markup do not execute or create interactive elements. Test editor paste separately.
- Switch from administrator to ordinary member and anonymous; test draft URLs, edit URLs, moderation, bookmarks and back navigation. Test delayed role fetch.
- Apply the new permission migration to a disposable copy of the actual target schema. Verify table/column privileges and all RLS policies, including pre-existing extra policies. Attempt direct counter writes as a member; expect denial. Verify actual like/comment triggers still update counts. Verify anonymous and non-owner cannot read or insert engagement on drafts.
- Confirm existing posts, profiles, slugs and engagement remain intact. Do not replay original seed migrations on production.
- Review remaining editor ingestion and server rendering. The new article renderer is browser-only; SSR article content and SEO need a separate solution. No live migration has been applied.
