import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { XhsPostSchema } from "../../src/schema/post.js";

const here = dirname(fileURLToPath(import.meta.url));
const sample = JSON.parse(
  readFileSync(join(here, "../fixtures/sample-post-graphic.json"), "utf8"),
);

describe("XhsPostSchema", () => {
  test("accepts the graphic sample fixture", () => {
    const r = XhsPostSchema.safeParse(sample);
    expect(r.success).toBe(true);
  });

  test("accepts video post with video field", () => {
    const r = XhsPostSchema.safeParse({
      ...sample,
      type: "video",
      video: { url: "https://x.com/v.mp4", duration_ms: 30000 },
    });
    expect(r.success).toBe(true);
  });

  test("rejects unknown source value", () => {
    const r = XhsPostSchema.safeParse({ ...sample, source: "scraper" });
    expect(r.success).toBe(false);
  });

  test("rejects when type is video but video field missing", () => {
    const r = XhsPostSchema.safeParse({
      ...sample,
      type: "video",
      video: undefined,
    });
    expect(r.success).toBe(false);
  });

  test("requires at least one image", () => {
    const r = XhsPostSchema.safeParse({ ...sample, images: [] });
    expect(r.success).toBe(false);
  });

  test("requires capturedAt to be ISO 8601", () => {
    const r = XhsPostSchema.safeParse({ ...sample, capturedAt: "yesterday" });
    expect(r.success).toBe(false);
  });

  test("preserves raw field as opaque record", () => {
    const r = XhsPostSchema.safeParse({
      ...sample,
      raw: { _scraper_meta: { ts: 12345 } },
    });
    expect(r.success).toBe(true);
  });
});
