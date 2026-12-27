import { CATEGORIES, type CategorySlug } from "./categories";

export const INDEXABLE_STATIC_PATHS = [
  "/",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/contribute",
  "/series",
] as const;

export function activeCategoryPaths(categories: readonly string[]) {
  const selected = new Set(categories);
  return CATEGORIES.filter((category) => selected.has(category.slug)).map(
    (category) => category.path,
  );
}

export function validArticleSlug(slug: string) {
  return (
    Boolean(slug) &&
    slug.length <= 160 &&
    slug !== "." &&
    slug !== ".." &&
    !Array.from(slug).some((character) => {
      const code = character.charCodeAt(0);
      return character === "/" || character === "\\" || code <= 31 || code === 127;
    })
  );
}

export function articleLastModified(post: {
  content_updated_at?: string | null;
  published_at?: string | null;
}) {
  const dates = [post.content_updated_at, post.published_at]
    .filter((value): value is string => Boolean(value))
    .map((value) => Date.parse(value))
    .filter(Number.isFinite);
  return dates.length ? new Date(Math.max(...dates)).toISOString() : undefined;
}

export function privatePage(path: string) {
  return /^\/(?:admin|auth|edit|write|bookmarks|following|reset-password|search)(?:\/|$)/.test(
    path,
  );
}

export type DocumentSeo = { path: string; status?: 404 | 503; noindex?: boolean };

export function articleDocumentPolicy(status: "published" | "missing" | "unavailable") {
  if (status === "missing") return { status: 404, noindex: true } as const;
  if (status === "unavailable") return { status: 503 } as const;
  return {};
}

export function categoryDocumentPolicy(
  category: CategorySlug,
  active: readonly CategorySlug[] | null,
  available: boolean,
) {
  if (!active || !available) return { status: 503 } as const;
  return active.includes(category) ? {} : { noindex: true };
}
