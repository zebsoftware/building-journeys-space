import { expect, test } from "bun:test";
import { journeyDay, plainUpdateHtml } from "../src/lib/journey-timeline";

test("journey day is calendar based", () => {
  expect(journeyDay("2026-12-01", "2026-12-01")).toBe(1);
  expect(journeyDay("2026-12-01", "2026-12-11")).toBe(11);
});
test("plain updates escape markup", () => {
  expect(plainUpdateHtml("<script>\nhello & world")).toBe(
    "<p>&lt;script&gt;</p><p>hello &amp; world</p>",
  );
});
