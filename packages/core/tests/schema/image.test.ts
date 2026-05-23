import { describe, expect, test } from "bun:test";
import { XhsImageSchema } from "../../src/schema/image.js";

describe("XhsImageSchema", () => {
  test("accepts minimal cover image with url", () => {
    const result = XhsImageSchema.safeParse({
      url: "https://sns-img.xhscdn.com/abc.jpg",
      is_cover: true,
    });
    expect(result.success).toBe(true);
  });

  test("accepts local_path-only image", () => {
    const result = XhsImageSchema.safeParse({
      local_path: "/tmp/xhs/abc.jpg",
      is_cover: false,
    });
    expect(result.success).toBe(true);
  });

  test("rejects image with neither url nor local_path", () => {
    const result = XhsImageSchema.safeParse({ is_cover: true });
    expect(result.success).toBe(false);
  });

  test("rejects non-boolean is_cover", () => {
    const result = XhsImageSchema.safeParse({
      url: "https://x.com/a.jpg",
      is_cover: "yes",
    });
    expect(result.success).toBe(false);
  });

  test("accepts optional ocr_text and detected_elements", () => {
    const result = XhsImageSchema.safeParse({
      url: "https://x.com/a.jpg",
      is_cover: true,
      ocr_text: "夏日防晒",
      detected_elements: ["人脸", "防晒霜"],
      width: 1080,
      height: 1920,
    });
    expect(result.success).toBe(true);
  });
});
