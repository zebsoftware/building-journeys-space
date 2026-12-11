import type { CategorySlug } from "@/lib/categories";

export const JOURNEY_STATUSES = ["active", "paused", "completed", "archived"] as const;
export type JourneyStatus = (typeof JOURNEY_STATUSES)[number];

export type JourneyForm = {
  title: string;
  description: string;
  goal: string;
  category: CategorySlug;
  visibility: "public" | "private";
  status: JourneyStatus;
  start_date: string;
  target_date: string;
};

export function validateJourney(form: JourneyForm): string | null {
  if (form.title.trim().length < 3 || form.title.trim().length > 150)
    return "Enter a title between 3 and 150 characters.";
  if (form.description.length > 5000 || form.goal.length > 2000)
    return "The description or goal is too long.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.start_date)) return "Choose a start date.";
  if (
    form.target_date &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(form.target_date) || form.target_date < form.start_date)
  )
    return "The target date must be on or after the start date.";
  return null;
}

export function journeySlug(title: string, suffix: string): string {
  const base = title
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 145)
    .replace(/-+$/g, "");
  return (base || "journey") + "-" + suffix;
}
