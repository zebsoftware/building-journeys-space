import { supabase } from "@/integrations/supabase/client";
import { POST_SELECT, POST_SUMMARY_SELECT } from "@/lib/post-select";
import type { CategorySlug } from "@/lib/categories";

export { POST_SELECT, POST_SUMMARY_SELECT } from "@/lib/post-select";

export type Author = {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
};

export type PublicProfile = Author & { cover_url: string | null; interests: CategorySlug[] };

export type PostRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  cover_image: string | null;
  category: CategorySlug;
  tags: string[];
  content: string;
  status: "draft" | "published";
  reflection_prompt: string | null;
  day_number: number | null;
  series_title?: string | null;
  series_part?: number | null;
  read_minutes: number;
  views: number;
  like_count: number;
  comment_count: number;
  published_at: string | null;
  content_updated_at?: string | null;
  created_at: string;
  author_id: string;
  author?: Author | null;
};

export type PostSummary = Pick<
  PostRow,
  | "id"
  | "slug"
  | "title"
  | "subtitle"
  | "cover_image"
  | "category"
  | "status"
  | "day_number"
  | "read_minutes"
  | "like_count"
  | "comment_count"
  | "published_at"
  | "created_at"
> & { author?: Pick<Author, "display_name" | "avatar_url"> | null };

export type Sort = "latest" | "popular" | "discussed";

function applySort<T>(query: T, sort: Sort): T {
  const q = query as unknown as {
    order: (column: string, options: { ascending: boolean; nullsFirst?: boolean }) => T;
  };
  if (sort === "popular") return q.order("like_count", { ascending: false });
  if (sort === "discussed") return q.order("comment_count", { ascending: false });
  return q.order("published_at", { ascending: false, nullsFirst: false });
}

export async function fetchPosts(options: {
  category?: CategorySlug;
  categories?: readonly CategorySlug[];
  limit?: number;
  offset?: number;
  search?: string;
  tag?: string;
  sort?: Sort;
}): Promise<PostSummary[]> {
  let query = supabase.from("posts").select(POST_SUMMARY_SELECT).eq("status", "published");

  if (options.category) query = query.eq("category", options.category);
  if (options.categories) query = query.in("category", [...options.categories]);
  if (options.tag) query = query.contains("tags", [options.tag]);
  if (options.search && options.search.trim()) {
    const term = options.search
      .trim()
      .slice(0, 120)
      .replace(/[^\p{L}\p{N}\s-]/gu, " ");
    query = query.or(`title.ilike.%${term}%,subtitle.ilike.%${term}%,content.ilike.%${term}%`);
  }
  query = applySort(query, options.sort ?? "latest");
  const limit = Math.max(1, Math.min(100, options.limit ?? 30));
  const offset = Math.max(0, options.offset ?? 0);
  query = query.order("id", { ascending: true }).range(offset, offset + limit - 1);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as unknown as PostSummary[];
}

export async function fetchPostBySlug(
  slug: string,
  { publishedOnly = false } = {},
): Promise<PostRow | null> {
  let query = supabase.from("posts").select(POST_SELECT).eq("slug", slug);
  if (publishedOnly) query = query.eq("status", "published");
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return (data as unknown as PostRow) ?? null;
}

export async function fetchAuthorPosts(
  authorId: string,
  includeDrafts = false,
): Promise<PostSummary[]> {
  let query = supabase.from("posts").select(POST_SUMMARY_SELECT).eq("author_id", authorId);
  if (!includeDrafts) query = query.eq("status", "published");
  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as PostSummary[];
}

export async function fetchProfileByUsername(username: string): Promise<PublicProfile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id,username,display_name,avatar_url,bio,created_at,cover_url,interests")
    .eq("username", username)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as PublicProfile) ?? null;
}
