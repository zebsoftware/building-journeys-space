import { describe, expect, test } from "bun:test";
import { orderDiscussion, validComment } from "../src/lib/discussion";

describe("discussion", () => {
  test("rejects blank and oversized responses", () => {
    expect(validComment(" ")).toBe(false);
    expect(validComment("x".repeat(2001))).toBe(false);
    expect(validComment("Hello")).toBe(true);
  });
  test("orders replies after their parent and handles orphaned rows", () => {
    const rows = [
      { id: "reply", parent_id: "root" },
      { id: "root", parent_id: null },
      { id: "orphan", parent_id: "missing" },
    ];
    expect(orderDiscussion(rows).map(({ comment, depth }) => [comment.id, depth])).toEqual([
      ["root", 0],
      ["reply", 1],
      ["orphan", 0],
    ]);
  });
  test("cycles cannot cause infinite recursion", () => {
    expect(
      orderDiscussion([
        { id: "a", parent_id: "b" },
        { id: "b", parent_id: "a" },
      ]),
    ).toHaveLength(2);
  });
});
