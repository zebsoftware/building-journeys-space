import { fetchPublicEditorialRows, fetchPublicPostRows } from "./public-posts.server";
import {
  activeCategoryPaths,
  articleLastModified,
  INDEXABLE_STATIC_PATHS,
  validArticleSlug,
} from "./seo-policy";
import { sitemapEntriesXml, type SitemapEntry } from "./seo";

const batchSize = 500;
const maxUrls = 50_000;
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;

type SitemapPost = {
  id: string;
  slug: string;
  status: string;
  content_updated_at: string | null;
  published_at: string | null;
};

async function publishedEntries(signal: AbortSignal): Promise<SitemapEntry[] | null> {
  const settings = (
    await fetchPublicEditorialRows<{ active_categories: string[] }>(signal)
  )?.[0];
  if (!settings) return null;

  const entries = new Map<string, SitemapEntry>(
    [...INDEXABLE_STATIC_PATHS, ...activeCategoryPaths(settings.active_categories)].map((path) => [
      path,
      { path },
    ]),
  );
  let cursor: string | undefined;

  while (entries.size < maxUrls) {
    const limit = Math.min(batchSize, maxUrls - entries.size);
    const rows = await fetchPublicPostRows<SitemapPost>(
      {
        select: "id,slug,status,content_updated_at,published_at",
        order: "id.asc",
        limit: String(limit),
        ...(cursor ? { id: `gt.${cursor}` } : {}),
      },
      signal,
    );
    if (!rows) return null;
    if (!rows.length) break;

    for (const post of rows) {
      if (post.status !== "published" || !validArticleSlug(post.slug)) continue;
      const path = `/post/${encodeURIComponent(post.slug)}`;
      const lastmod = articleLastModified(post);
      entries.set(path, { path, ...(lastmod ? { lastmod } : {}) });
    }
    if (rows.length < limit) break;
    const next = rows.at(-1)?.id;
    if (!next || !uuid.test(next) || (cursor && next <= cursor)) return null;
    cursor = next;
  }

  return [...entries.values()];
}

export async function serveSitemap(request: Request): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  }

  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(5000)]);
  const entries = await publishedEntries(signal);
  if (!entries) {
    return new Response(request.method === "HEAD" ? null : "Sitemap temporarily unavailable.", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }

  return new Response(request.method === "HEAD" ? null : sitemapEntriesXml(entries), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=60",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
