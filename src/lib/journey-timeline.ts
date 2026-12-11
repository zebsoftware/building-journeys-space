export const UPDATE_TYPES = ["progress", "achievement", "challenge", "reflection"] as const;
export type UpdateType = (typeof UPDATE_TYPES)[number];

export function journeyDay(start: string, entry: string): number {
  return (
    Math.floor((Date.parse(entry + "T00:00:00Z") - Date.parse(start + "T00:00:00Z")) / 86400000) + 1
  );
}

export function escapeUpdateText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function plainUpdateHtml(value: string): string {
  return value
    .trim()
    .split(/\r?\n/)
    .map((line) => "<p>" + escapeUpdateText(line) + "</p>")
    .join("");
}
