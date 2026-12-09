import { supabase } from "@/integrations/supabase/client";

export async function fetchAuthorStats(authorId: string) {
  const { data, error } = await supabase
    .rpc("author_public_stats", { target_id: authorId })
    .single();
  if (error) throw error;
  return data;
}

export async function fetchIsFollowing(userId: string, authorId: string) {
  const { data, error } = await supabase
    .from("author_follows")
    .select("following_id")
    .eq("follower_id", userId)
    .eq("following_id", authorId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function setFollowing(userId: string, authorId: string, follow: boolean) {
  if (userId === authorId) throw new Error("You cannot follow yourself.");
  if (follow) {
    const { error } = await supabase.from("author_follows").insert({
      follower_id: userId,
      following_id: authorId,
    });
    if (error && error.code !== "23505") throw error;
  } else {
    const { error } = await supabase
      .from("author_follows")
      .delete()
      .eq("follower_id", userId)
      .eq("following_id", authorId);
    if (error) throw error;
  }
}
