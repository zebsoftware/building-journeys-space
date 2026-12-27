import { createServerFn } from "@tanstack/react-start";
import { CATEGORIES, type CategorySlug } from "@/lib/categories";
import { POST_SUMMARY_SELECT } from "@/lib/post-select";
import { fetchPublicEditorialRows, fetchPublicPostRows } from "@/lib/public-posts.server";
import { recordDocumentSeo } from "@/lib/seo-response.server";
import { categoryDocumentPolicy } from "@/lib/seo-policy";
import type { PostSummary } from "@/lib/posts";

export const loadPublicCategory = createServerFn({ method: "GET" })
  .validator((slug: CategorySlug) => {
    if (!CATEGORIES.some((category) => category.slug === slug)) throw new Error("Invalid category");
    return slug;
  })
  .handler(async ({ data: slug }) => {
    const deadline = AbortSignal.timeout(3000);
    const [settings, posts] = await Promise.all([
      fetchPublicEditorialRows<{ active_categories: CategorySlug[] }>(deadline),
      fetchPublicPostRows<PostSummary>(
        {
          select: POST_SUMMARY_SELECT,
          category: `eq.${slug}`,
          order: "published_at.desc.nullslast,id.asc",
          limit: "30",
        },
        deadline,
      ),
    ]);
    const active = settings?.[0]?.active_categories ?? null;
    recordDocumentSeo(`/${slug}`, categoryDocumentPolicy(slug, active, posts !== null));
    return {
      active: active ? active.includes(slug) : null,
      posts: posts?.filter((post) => post.status === "published") ?? null,
    };
  });
