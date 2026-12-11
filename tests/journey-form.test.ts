import { expect, test } from "bun:test";
import { journeySlug, validateJourney, type JourneyForm } from "../src/lib/journey-form";

const valid: JourneyForm = {
  title: "Build a product",
  description: "",
  goal: "Launch",
  category: "business",
  visibility: "private",
  status: "active",
  start_date: "2026-12-11",
  target_date: "",
};

test("journey validation and stable safe slugs", () => {
  expect(validateJourney(valid)).toBeNull();
  expect(validateJourney({ ...valid, title: "  " })).not.toBeNull();
  expect(validateJourney({ ...valid, target_date: "2026-12-10" })).not.toBeNull();
  expect(journeySlug("My first product!", "abc123")).toBe("my-first-product-abc123");
  expect(journeySlug("测试", "abc123")).toBe("journey-abc123");
});
