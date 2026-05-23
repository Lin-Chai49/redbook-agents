import { describe, expect, test } from "bun:test";
import { ViralPatternSchema } from "../../src/schema/viral.js";

describe("ViralPatternSchema", () => {
  test("accepts a complete pattern", () => {
    const r = ViralPatternSchema.safeParse({
      source_post_id: "n_abc123",
      title_pattern: "数字+痛点+解决",
      hook_strategy: "争议开场",
      structure: ["痛点", "原因", "方法", "效果"],
      cta_type: "evergreen_save",
      tag_distribution: { core: 3, long_tail: 5 },
      applicable_verticals: ["beauty", "skincare"],
    });
    expect(r.success).toBe(true);
  });

  test("rejects negative counts in tag_distribution", () => {
    const r = ViralPatternSchema.safeParse({
      source_post_id: "n_1",
      title_pattern: "x",
      hook_strategy: "y",
      structure: ["a"],
      cta_type: "z",
      tag_distribution: { core: -1, long_tail: 0 },
      applicable_verticals: [],
    });
    expect(r.success).toBe(false);
  });
});
