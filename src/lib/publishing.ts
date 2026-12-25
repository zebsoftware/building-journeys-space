import { z } from "zod";
import { CATEGORIES, type CategorySlug } from "./categories";
import { safeWebUrl } from "./safe-url";

const category = z.custom<CategorySlug>((value) => CATEGORIES.some((c) => c.slug === value));
export const draftSchema = z.object({
  title: z.string().max(150),
  subtitle: z.string().max(300),
  category,
  tags: z.string().max(500),
  coverImage: z.string().max(2048),
  reflectionPrompt: z.string().max(500),
  dayNumber: z.string().max(10),
  seriesTitle: z.string().max(100).default(""),
  seriesPart: z.string().max(4).default(""),
  content: z.string().max(200000),
});
export type PostDraft = z.infer<typeof draftSchema>;

export function validateDraft(draft: PostDraft, publish: boolean): string | null {
  if (!draftSchema.safeParse(draft).success) return "Check the field lengths and category.";
  if (draft.title.trim().length < 3) return "Give your post a title of at least 3 characters.";
  if (draft.coverImage.trim() && !safeWebUrl(draft.coverImage))
    return "Enter a valid HTTP or HTTPS cover image URL.";
  const tags = draft.tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  if (tags.length > 12 || tags.some((tag) => tag.length > 40))
    return "Use at most 12 tags, each up to 40 characters.";
  if (
    draft.dayNumber &&
    (!/^\d+$/.test(draft.dayNumber) ||
      Number(draft.dayNumber) < 1 ||
      Number(draft.dayNumber) > 36500)
  )
    return "Day number must be between 1 and 36500.";
  const seriesTitle = draft.seriesTitle?.trim() ?? "";
  const seriesPart = draft.seriesPart ?? "";
  if (Boolean(seriesTitle) !== Boolean(seriesPart)) return "Enter both series title and part.";
  if (
    seriesPart &&
    (!/^\d+$/.test(seriesPart) || Number(seriesPart) < 1 || Number(seriesPart) > 1000)
  )
    return "Series part must be between 1 and 1000.";
  const text = draft.content
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .trim();
  if (publish && !text && !(draft.category === "creativity" && safeWebUrl(draft.coverImage)))
    return "Add something to share before publishing.";
  return null;
}
export const writingPrompts: Record<CategorySlug, string[]> = {
  stories: [
    "Set the scene",
    "What happened?",
    "How did it affect you?",
    "Reflection (label fiction clearly)",
  ],
  learning: ["Introduce the book or lesson", "Key insights", "How you applied them", "Takeaways"],
  creativity: ["Show your work", "Inspiration", "Creative process", "Credits if applicable"],
  ideas: ["The question or opinion", "Explore possibilities", "Implications", "Invite discussion"],
  journeys: ["What happened", "Progress", "Challenges", "Next steps"],
  business: [
    "Company and problem",
    "Business model",
    "Strategy and outcomes",
    "Lessons and sources",
  ],
  people: ["Early life", "Challenges and turning points", "Achievements", "Lessons and sources"],
  technology: [
    "The problem or breakthrough",
    "How it works",
    "Real-world impact and limitations",
    "Lessons and credible sources",
  ],
};
export function draftKey(userId: string, postId?: string): string {
  return "founder:draft:v1:" + userId + ":" + (postId ?? "new");
}
