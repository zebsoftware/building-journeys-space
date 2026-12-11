import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { journeySlug, validateJourney, type JourneyForm } from "@/lib/journey-form";

export type Journey = Database["public"]["Tables"]["journeys"]["Row"];

export async function fetchMyJourneys(userId: string, offset = 0) {
  const { data, error } = await supabase.from("journeys").select("*").eq("author_id", userId)
    .order("updated_at", { ascending: false }).order("id").range(offset, offset + 19);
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
    completed_at: form.status === "completed" ? existing?.completed_at ?? new Date().toISOString() : null,
  };
  const { data, error } = existing
    ? await supabase.from("journeys").update(values).eq("id", existing.id).eq("author_id", userId).select("*").single()
    : await supabase.from("journeys").insert({ ...values, author_id: userId, slug: journeySlug(values.title, crypto.randomUUID().slice(0, 12)) }).select("*").single();
  if (error) throw error;
  return data;
}
