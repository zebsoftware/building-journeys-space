import { supabase } from "@/integrations/supabase/client";
import { plainUpdateHtml, type UpdateType } from "@/lib/journey-timeline";
import type { Database } from "@/integrations/supabase/types";
import { journeySlug, validateJourney, type JourneyForm } from "@/lib/journey-form";

export type Journey = Database["public"]["Tables"]["journeys"]["Row"];

export async function fetchMyJourneys(userId: string, offset = 0) {
  const { data, error } = await supabase
    .from("journeys")
    .select("*")
    .eq("author_id", userId)
    .order("updated_at", { ascending: false })
    .order("id")
    .range(offset, offset + 19);
  if (error) throw error;
  return data ?? [];
}

export async function saveJourney(userId: string, form: JourneyForm, existing?: Journey) {
  const issue = validateJourney(form);
  if (issue) throw new Error(issue);
  const values = {
    title: form.title.trim(),
    description: form.description.trim(),
    goal: form.goal.trim(),
    category: form.category,
    visibility: form.visibility,
    status: form.status,
    start_date: form.start_date,
    target_date: form.target_date || null,
    completed_at:
      form.status === "completed" ? (existing?.completed_at ?? new Date().toISOString()) : null,
  };
  const { data, error } = existing
    ? await supabase
        .from("journeys")
        .update(values)
        .eq("id", existing.id)
        .eq("author_id", userId)
        .select("*")
        .single()
    : await supabase
        .from("journeys")
        .insert({
          ...values,
          author_id: userId,
          slug: journeySlug(values.title, crypto.randomUUID().slice(0, 12)),
        })
        .select("*")
        .single();
  if (error) throw error;
  return data;
}

export async function fetchJourney(slug: string) {
  const { data, error } = await supabase
    .from("journeys")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function discoverJourneys(offset = 0) {
  const { data, error } = await supabase
    .from("journeys")
    .select("*")
    .eq("visibility", "public")
    .neq("status", "archived")
    .order("created_at", { ascending: false })
    .order("id")
    .range(offset, offset + 19);
  if (error) throw error;
  return data ?? [];
}

export async function fetchJourneyUpdates(id: string, offset = 0, includeDrafts = false) {
  let query = supabase
    .from("posts")
    .select("id,slug,title,subtitle,content,journey_entry_date,update_type,status")
    .eq("journey_id", id);
  if (!includeDrafts) query = query.eq("status", "published");
  const { data, error } = await query
    .order("journey_entry_date", { ascending: false })
    .order("id")
    .range(offset, offset + 19);
  if (error) throw error;
  return data ?? [];
}

export type Milestone = Database["public"]["Tables"]["journey_milestones"]["Row"];

export async function fetchMilestones(id: string) {
  const { data, error } = await supabase
    .from("journey_milestones")
    .select("*")
    .eq("journey_id", id)
    .order("position")
    .order("id")
    .limit(200);
  if (error) throw error;
  return data ?? [];
}

export async function addMilestone(id: string, title: string, date: string) {
  const { error } = await supabase
    .from("journey_milestones")
    .insert({ journey_id: id, title: title.trim(), target_date: date || null });
  if (error) throw error;
}

export async function toggleMilestone(milestone: Milestone) {
  const { error } = await supabase
    .from("journey_milestones")
    .update({ completed_at: milestone.completed_at ? null : new Date().toISOString() })
    .eq("id", milestone.id)
    .eq("journey_id", milestone.journey_id)
    .select("id")
    .single();
  if (error) throw error;
}

export async function deleteMilestone(milestone: Milestone) {
  const { error } = await supabase
    .from("journey_milestones")
    .delete()
    .eq("id", milestone.id)
    .eq("journey_id", milestone.journey_id)
    .select("id")
    .single();
  if (error) throw error;
}

export async function isFollowingJourney(id: string, userId: string) {
  const { data, error } = await supabase
    .from("journey_follows")
    .select("journey_id")
    .eq("journey_id", id)
    .eq("follower_id", userId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function setJourneyFollow(id: string, userId: string, following: boolean) {
  const { error } = following
    ? await supabase.from("journey_follows").insert({ journey_id: id, follower_id: userId })
    : await supabase
        .from("journey_follows")
        .delete()
        .eq("journey_id", id)
        .eq("follower_id", userId);
  if (error && !(following && error.code === "23505")) throw error;
}

export async function fetchFollowedJourneys(userId: string, offset = 0) {
  const { data, error } = await supabase
    .from("journey_follows")
    .select("journey_id")
    .eq("follower_id", userId)
    .order("created_at", { ascending: false })
    .order("journey_id")
    .range(offset, offset + 19);
  if (error) throw error;
  const ids = (data ?? []).map((item) => item.journey_id);
  if (!ids.length) return { journeys: [] as Journey[], next: false };
  const result = await supabase
    .from("journeys")
    .select("*")
    .in("id", ids)
    .eq("visibility", "public");
  if (result.error) throw result.error;
  return { journeys: result.data ?? [], next: ids.length === 20 };
}

export async function createJourneyUpdate(
  journey: Journey,
  userId: string,
  title: string,
  body: string,
  type: UpdateType,
  date: string,
  status: "draft" | "published",
) {
  if (journey.author_id !== userId || journey.status === "archived")
    throw new Error("This journey cannot be updated.");
  if (
    title.trim().length < 3 ||
    title.trim().length > 150 ||
    !body.trim() ||
    body.length > 20000 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    date < journey.start_date
  )
    throw new Error("Check title, text and entry date.");
  const { error } = await supabase.from("posts").insert({
    author_id: userId,
    journey_id: journey.id,
    title: title.trim(),
    slug: journeySlug(title, crypto.randomUUID().slice(0, 12)),
    category: journey.category,
    content: plainUpdateHtml(body),
    update_type: type,
    journey_entry_date: date,
    status,
    published_at: status === "published" ? new Date().toISOString() : null,
    read_minutes: Math.max(1, Math.ceil(body.trim().split(/\s+/).length / 200)),
    day_number: null,
  });
  if (error) throw error;
}

export async function publishJourneyDraft(id: string, journeyId: string, userId: string) {
  const { error } = await supabase
    .from("posts")
    .update({ status: "published", published_at: new Date().toISOString() })
    .eq("id", id)
    .eq("journey_id", journeyId)
    .eq("author_id", userId)
    .eq("status", "draft")
    .select("id")
    .single();
  if (error) throw error;
}
