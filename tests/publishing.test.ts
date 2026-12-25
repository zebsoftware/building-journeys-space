import { expect, test } from "bun:test";
import { draftKey, validateDraft, writingPrompts, type PostDraft } from "../src/lib/publishing";
const draft: PostDraft = {
  title: "A real story",
  subtitle: "",
  category: "stories",
  tags: "",
  coverImage: "",
  reflectionPrompt: "",
  dayNumber: "",
  content: "<p>Hello</p>",
};
test("valid post and empty draft behavior", () => {
  expect(validateDraft(draft, true)).toBeNull();
  expect(validateDraft({ ...draft, content: "" }, false)).toBeNull();
  expect(validateDraft({ ...draft, content: "<p>&nbsp;</p>" }, true)).not.toBeNull();
});
test("validation and account-scoped recovery", () => {
  expect(validateDraft({ ...draft, coverImage: "javascript:alert(1)" }, true)).not.toBeNull();
  expect(validateDraft({ ...draft, dayNumber: "-2" }, false)).not.toBeNull();
  expect(draftKey("a", "post")).not.toBe(draftKey("b", "post"));
  expect(Object.keys(writingPrompts)).toHaveLength(8);
  expect(validateDraft({ ...draft, category: "technology" }, true)).toBeNull();
  expect(writingPrompts.technology.length).toBeGreaterThan(0);
});
