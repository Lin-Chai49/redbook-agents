import { describe, expect, test } from "bun:test";
import { XhsVideoSchema } from "../../src/schema/video.js";

describe("XhsVideoSchema", () => {
  test("accepts minimal video", () => {
    const r = XhsVideoSchema.safeParse({
      url: "https://sns-video.xhscdn.com/abc.mp4",
      duration_ms: 30000,
    });
    expect(r.success).toBe(true);
  });

  test("accepts optional transcript", () => {
    const r = XhsVideoSchema.safeParse({
      url: "https://x.com/v.mp4",
      duration_ms: 5000,
      transcript: "你好我是秋梅",
      thumbnail_url: "https://x.com/t.jpg",
    });
    expect(r.success).toBe(true);
  });

  test("rejects negative duration", () => {
    const r = XhsVideoSchema.safeParse({
      url: "https://x.com/v.mp4",
      duration_ms: -100,
    });
    expect(r.success).toBe(false);
  });
});
