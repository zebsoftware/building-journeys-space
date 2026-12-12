import { createServerFn } from "@tanstack/react-start";
import type { CategorySlug } from "@/lib/categories";
import { DEFAULT_EDITORIAL, type EditorialSettings } from "@/lib/editorial";
import type { PostSummary } from "@/lib/posts";
import { POST_SUMMARY_SELECT } from "@/lib/post-select";
import { fetchPublicEditorialRows, fetchPublicPostRows } from "@/lib/public-posts.server";

export const loadPublicHome = createServerFn({ method: "GET" }).handler(async () => {
  const settings =
    (await fetchPublicEditorialRows<EditorialSettings>(AbortSignal.timeout(1200)))?.[0] ??
    DEFAULT_EDITORIAL;
  const deadline = AbortSignal.timeout(1800);
  const categoryFilter = `in.(${settings.active_categories.join(",")})`;

  async function list(limit: number, category?: CategorySlug, id?: string) {
    const rows = await fetchPublicPostRows<PostSummary>(
      {
        select: POST_SUMMARY_SELECT,
        order: "published_at.desc.nullslast",
        limit: String(limit),
        category: category ? `eq.${category}` : categoryFilter,
        ...(id ? { id: `eq.${id}` } : {}),
      },
      deadline,
    );
    return rows?.filter((post) => post.status === "published") ?? null;
  }

  const [latest, featured, entries] = await Promise.all([
    list(9),
    settings.featured_post_id ? list(1, undefined, settings.featured_post_id) : Promise.resolve([]),
    Promise.all(
      settings.active_categories.map(async (slug) => [slug, await list(4, slug)] as const),
    ),
  ]);
  return {
    settings,
    latest,
    featured: featured?.[0] ?? null,
    byCategory: Object.fromEntries(entries) as Partial<Record<CategorySlug, PostSummary[] | null>>,
  };
});
