import { describe, expect, test } from "bun:test";
import { XhsAuthorSchema } from "../../src/schema/author.js";

describe("XhsAuthorSchema", () => {
  test("accepts minimal author", () => {
    const r = XhsAuthorSchema.safeParse({
      id: "u_abc123",
      handle: "qiumei_lipstick",
      nickname: "秋梅口红铺",
    });
    expect(r.success).toBe(true);
  });

  test("accepts full author with optional fields", () => {
    const r = XhsAuthorSchema.safeParse({
      id: "u_abc123",
      handle: "qiumei_lipstick",
      nickname: "秋梅口红铺",
      bio: "口红种草 / 平价好物",
      follower_count: 12450,
      vertical: "beauty",
    });
    expect(r.success).toBe(true);
  });

  test("rejects empty id", () => {
    const r = XhsAuthorSchema.safeParse({
      id: "",
      handle: "x",
      nickname: "y",
    });
    expect(r.success).toBe(false);
  });

  test("rejects negative follower count", () => {
    const r = XhsAuthorSchema.safeParse({
      id: "u1",
      handle: "h",
      nickname: "n",
      follower_count: -5,
    });
    expect(r.success).toBe(false);
  });
});
