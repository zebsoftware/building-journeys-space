import { validComment } from "@/lib/discussion";
import { isReaction, type Reaction } from "@/lib/reactions";
import { supabase } from "@/integrations/supabase/client";
import { POST_SUMMARY_SELECT, type Author, type PostSummary } from "@/lib/posts";

export type CommentRow = {
  id: string;
  post_id: string;
  parent_id: string | null;
  author_id: string;
  body: string;
  created_at: string;
  author?: Author | null;
};

export async function fetchComments(postId: string): Promise<CommentRow[]> {
  const { data, error } = await supabase
    .from("comments")
    .select(
      "id,post_id,parent_id,author_id,body,created_at,author:profiles(id,username,display_name,avatar_url,bio)",
    )
    .eq("post_id", postId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as unknown as CommentRow[];
}

export async function addComment(input: {
  postId: string;
  authorId: string;
  body: string;
  parentId?: string | null;
}) {
  if (!validComment(input.body)) throw new Error("Responses must contain 1–2000 characters.");
  const { error } = await supabase.from("comments").insert({
    post_id: input.postId,
    author_id: input.authorId,
    body: input.body.trim(),
    parent_id: input.parentId ?? null,
  });
  if (error) throw error;
}

export async function deleteComment(id: string) {
  const { error } = await supabase.from("comments").delete().eq("id", id).select("id").single();
  if (error) throw error;
}

export async function fetchEngagement(postId: string, userId: string | null) {
  if (!userId) return { liked: false, reaction: null, bookmarked: false };
  const [{ data: like, error: likeError }, { data: bookmark, error: bookmarkError }] =
    await Promise.all([
      supabase
        .from("likes")
        .select("reaction")
        .eq("post_id", postId)
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("bookmarks")
        .select("post_id")
        .eq("post_id", postId)
        .eq("user_id", userId)
        .maybeSingle(),
    ]);
  if (likeError) throw likeError;
  if (bookmarkError) throw bookmarkError;
  return {
    liked: Boolean(like),
    reaction: isReaction(like?.reaction) ? like.reaction : null,
    bookmarked: Boolean(bookmark),
  };
}

export async function toggleLike(postId: string, userId: string, liked: boolean) {
  if (liked) {
    const { error } = await supabase
      .from("likes")
      .delete()
      .eq("post_id", postId)
      .eq("user_id", userId);
    if (error) throw error;
  } else {
    const { error } = await supabase.from("likes").insert({ post_id: postId, user_id: userId });
    if (error) throw error;
  }
}

export async function toggleBookmark(postId: string, userId: string, bookmarked: boolean) {
  if (bookmarked) {
    const { error } = await supabase
      .from("bookmarks")
      .delete()
      .eq("post_id", postId)
      .eq("user_id", userId);
    if (error) throw error;
  } else {
    const { error } = await supabase.from("bookmarks").insert({ post_id: postId, user_id: userId });
    if (error) throw error;
  }
}

export async function fetchBookmarkedPosts(userId: string) {
  const { data, error } = await supabase
    .from("bookmarks")
    .select(`created_at,post:posts(${POST_SUMMARY_SELECT})`)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).flatMap(({ post }) => (post ? [post as PostSummary] : []));
}

export async function incrementViews(slug: string) {
  await fetch("/api/traffic/view", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug }),
  }).catch(() => undefined);
}

export async function setReaction(
  postId: string,
  userId: string,
  reaction: Reaction | null,
  current: Reaction | null,
) {
  if (reaction === null) {
    const { error } = await supabase
      .from("likes")
      .delete()
      .eq("post_id", postId)
      .eq("user_id", userId);
    if (error) throw error;
  } else if (current !== null) {
    const { error } = await supabase
      .from("likes")
      .update({ reaction })
      .eq("post_id", postId)
      .eq("user_id", userId)
      .select("reaction")
      .single();
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from("likes")
      .insert({ post_id: postId, user_id: userId, reaction });
    if (error) throw error;
  }
}
