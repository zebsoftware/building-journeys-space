import { describe, expect, test } from "bun:test";
import { isReaction, nextReaction, REACTIONS } from "../src/lib/reactions";

describe("community reactions", () => {
  test("five distinct allowed reactions", () => {
    expect(new Set(REACTIONS.map((reaction) => reaction.id)).size).toBe(5);
    expect(isReaction("invalid")).toBe(false);
    expect(isReaction(null)).toBe(false);
  });
  test("select, switch and remove", () => {
    expect(nextReaction(null, "loved")).toBe("loved");
    expect(nextReaction("loved", "learned")).toBe("learned");
    expect(nextReaction("learned", "learned")).toBeNull();
  });
});
