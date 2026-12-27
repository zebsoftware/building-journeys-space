import { createServerFn } from "@tanstack/react-start";
import { POST_SELECT, POST_SUMMARY_SELECT } from "@/lib/post-select";
import { fetchPublicEditorialRows, fetchPublicPostRows } from "@/lib/public-posts.server";
import { recordDocumentSeo } from "@/lib/seo-response.server";
import { articleDocumentPolicy, validArticleSlug } from "@/lib/seo-policy";
import type { CategorySlug } from "@/lib/categories";
import type { PostRow, PostSummary } from "@/lib/posts";

type Result =
  | { status: "published"; post: PostRow; related: PostSummary[] | null; categoryVisible: boolean }
  | { status: "missing" | "unavailable"; post: null; related: null; categoryVisible: false };

async function readArticle(slug: string): Promise<Result> {
  if (!validArticleSlug(slug))
    return { status: "missing", post: null, related: null, categoryVisible: false };
  const rows = await fetchPublicPostRows<PostRow>(
    { select: POST_SELECT, slug: `eq.${slug}`, limit: "1" },
    AbortSignal.timeout(3000),
  );
  if (!rows) return { status: "unavailable", post: null, related: null, categoryVisible: false };
  const post = rows[0];
  if (post?.status !== "published")
    return { status: "missing", post: null, related: null, categoryVisible: false };

  const deadline = AbortSignal.timeout(1500);
  const [related, settings] = await Promise.all([
    fetchPublicPostRows<PostSummary>(
      {
        select: POST_SUMMARY_SELECT,
        category: `eq.${post.category}`,
        id: `neq.${post.id}`,
        order: "published_at.desc.nullslast,id.asc",
        limit: "3",
      },
      deadline,
    ),
    fetchPublicEditorialRows<{ active_categories: CategorySlug[] }>(deadline),
  ]);
  return {
    status: "published",
    post,
    related: related?.filter((item) => item.status === "published" && item.id !== post.id) ?? null,
    categoryVisible: settings?.[0]?.active_categories.includes(post.category) ?? false,
  };
}

export const loadPublicArticle = createServerFn({ method: "GET" })
  .validator((slug: string) => {
    if (typeof slug !== "string") throw new Error("Invalid article URL");
    return slug;
  })
  .handler(async ({ data: slug }): Promise<Result> => {
    const result = await readArticle(slug);
    recordDocumentSeo(`/post/${encodeURIComponent(slug)}`, articleDocumentPolicy(result.status));
    return result;
  });
