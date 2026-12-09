import { supabase } from "@/integrations/supabase/client";
import { POST_SUMMARY_SELECT, type PostSummary } from "@/lib/posts";

export const FOLLOWING_PAGE_SIZE = 20;

export async function fetchFollowingPage(offset: number) {
  const { data: rows, error } = await supabase.rpc("following_feed_ids", {
    page_offset: offset,
    page_size: FOLLOWING_PAGE_SIZE,
  });
  if (error) throw error;
  const ids = (rows ?? []).map((row) => row.post_id);
  if (!ids.length) return { posts: [] as PostSummary[], nextOffset: undefined };
  const { data, error: postsError } = await supabase
    .from("posts")
    .select(POST_SUMMARY_SELECT)
    .eq("status", "published")
    .in("id", ids);
  if (postsError) throw postsError;
  const indexed = new Map(
    ((data ?? []) as unknown as PostSummary[]).map((post) => [post.id, post]),
  );
  return {
    posts: ids.flatMap((id) => {
      const post = indexed.get(id);
      return post ? [post] : [];
    }),
    nextOffset: ids.length === FOLLOWING_PAGE_SIZE ? offset + FOLLOWING_PAGE_SIZE : undefined,
  };
}
