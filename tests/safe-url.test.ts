import { describe, expect, test } from "bun:test";
import { safeWebUrl } from "../src/lib/safe-url";
describe("safe user URLs", () => {
  test("accepts ordinary web URLs", () => {
    expect(safeWebUrl("https://example.com/art.jpg")).toBe("https://example.com/art.jpg");
  });
  test("rejects unsafe schemes, credentials and control characters", () => {
    for (const input of [
      "javascript:alert(1)",
      "data:text/html,test",
      "vbscript:test",
      "//example.com",
      "https://user:pass@example.com",
      "java\nscript:alert(1)",
      "https://exam\tple.com",
    ]) {
      expect(safeWebUrl(input)).toBeUndefined();
    }
  });
});
