import { createServerFn } from "@tanstack/react-start";
import { fetchPublicPostRows } from "@/lib/public-posts.server";

export type SeriesArticle = {
  id: string;
  slug: string;
  title: string;
  author_id: string;
  series_title: string;
  series_part: number;
  published_at: string | null;
  created_at: string;
};

export const loadPublicSeries = createServerFn({ method: "GET" }).handler(async () => {
  return fetchPublicPostRows<SeriesArticle>(
    {
      select: "id,slug,title,author_id,series_title,series_part,published_at,created_at",
      series_title: "not.is.null",
      series_part: "not.is.null",
      order: "published_at.desc.nullslast,id.asc",
      limit: "500",
    },
    AbortSignal.timeout(2500),
  );
});
