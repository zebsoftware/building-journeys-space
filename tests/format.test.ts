import { expect, test } from "bun:test";
import { formatDate, timeAgo } from "../src/lib/format";

test("publication dates are explicit and stable in UTC", () => {
  expect(formatDate("2026-10-26T13:09:18.791+00:00")).toBe("October 26, 2026");
  expect(formatDate("invalid")).toBe("");
});

test("relative dates use the correct duration", () => {
  const now = Date.now();
  expect(timeAgo(new Date(now - 14 * 86400000).toISOString())).toBe("2 weeks ago");
  expect(timeAgo(new Date(now - 45 * 86400000).toISOString())).toBe("1 month ago");
});
