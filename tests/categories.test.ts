import { expect, test } from "bun:test";
import { CATEGORIES, CATEGORY_BY_SLUG, categoryLabel } from "../src/lib/categories";
test("seven unique categories retain legacy identifiers and routes", () => {
  expect(CATEGORIES).toHaveLength(7);
  expect(new Set(CATEGORIES.map((c) => c.slug)).size).toBe(7);
  expect(CATEGORIES.map((c) => c.slug)).toEqual([
    "stories",
    "learning",
    "creativity",
    "ideas",
    "journeys",
    "business",
    "people",
  ]);
  for (const c of CATEGORIES) {
    expect(c.path).toBe("/" + c.slug);
    expect(CATEGORY_BY_SLUG[c.slug]).toBe(c);
    expect(categoryLabel(c.slug)).toBe(c.label);
    expect(c.topics.length).toBeGreaterThan(0);
  }
});
