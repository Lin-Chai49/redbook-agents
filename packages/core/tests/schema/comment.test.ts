import { describe, expect, test } from "bun:test";
import { XhsCommentSchema } from "../../src/schema/comment.js";

const sample = {
  id: "c_1",
  post_id: "n_abc123",
  author: { id: "u_x", handle: "user_x", nickname: "X" },
  content: "好看",
  timestamp: "2026-05-22T10:00:00Z",
};

describe("XhsCommentSchema", () => {
  test("accepts minimal comment", () => {
    expect(XhsCommentSchema.safeParse(sample).success).toBe(true);
  });

  test("accepts with reply_to and likes", () => {
    expect(
      XhsCommentSchema.safeParse({
        ...sample,
        reply_to: "c_0",
        likes: 5,
      }).success,
    ).toBe(true);
  });

  test("rejects invalid sentiment value", () => {
    expect(
      XhsCommentSchema.safeParse({ ...sample, sentiment: "maybe" }).success,
    ).toBe(false);
  });

  test("rejects invalid intent value", () => {
    expect(
      XhsCommentSchema.safeParse({ ...sample, intent: "rant" }).success,
    ).toBe(false);
  });

  test("accepts all valid sentiment + intent combos", () => {
    expect(
      XhsCommentSchema.safeParse({
        ...sample,
        sentiment: "negative",
        intent: "complaint",
      }).success,
    ).toBe(true);
  });
});
