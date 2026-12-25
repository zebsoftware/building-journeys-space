import { expect, test } from "bun:test";
import { CATEGORIES, LAUNCH_CATEGORIES, LAUNCH_CATEGORY_SLUGS } from "../src/lib/categories";
test("launch showcases four topics without removing any existing categories", () => {
  expect([...LAUNCH_CATEGORY_SLUGS]).toEqual(["stories", "learning", "ideas", "people"]);
  expect(LAUNCH_CATEGORIES.map((category) => category.index)).toEqual(["01", "02", "03", "04"]);
  expect(CATEGORIES.length).toBe(8);
  expect(CATEGORIES.some((category) => category.slug === "technology")).toBe(true);
});
