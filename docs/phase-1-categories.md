# Seven-category rollout
Apply the additive enum migration to staging before deploying the application. Existing enum values, post slugs, author IDs and records are unchanged. The five existing category paths remain stable. New paths: /business and /people.
Topic suggestions are UI metadata, not normalized database subcategories; writers can use existing tags. Normalized subcategories remain a future migration.
Run bun test, bunx tsc --noEmit and bun run build (route generation occurs during build). Check seven category links on desktop/mobile, all search filters, publishing and editing each category, empty/error states and legacy article URLs. Compare pre/post migration counts and verify existing posts. Never replay seed migrations in production. No production migration applied.
