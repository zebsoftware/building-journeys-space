export const REACTIONS = [
  { id: "loved", label: "Loved it", emoji: "❤️" },
  { id: "relatable", label: "Relatable", emoji: "🤝" },
  { id: "learned", label: "Learned something", emoji: "💡" },
  { id: "inspired", label: "Inspired me", emoji: "✨" },
  { id: "thoughtful", label: "Made me think", emoji: "🤔" },
] as const;

export type Reaction = (typeof REACTIONS)[number]["id"];

export function isReaction(value: unknown): value is Reaction {
  return REACTIONS.some((reaction) => reaction.id === value);
}

export function nextReaction(current: Reaction | null, selected: Reaction): Reaction | null {
  return current === selected ? null : selected;
}
