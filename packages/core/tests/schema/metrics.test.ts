import { describe, expect, test } from "bun:test";
import { XhsMetricsSchema, computeDerived } from "../../src/schema/metrics.js";

describe("XhsMetricsSchema", () => {
  test("accepts empty metrics", () => {
    const r = XhsMetricsSchema.safeParse({});
    expect(r.success).toBe(true);
  });

  test("accepts full metrics", () => {
    const r = XhsMetricsSchema.safeParse({
      likes: 100,
      collects: 50,
      comments_count: 20,
      shares: 5,
      views: 10000,
    });
    expect(r.success).toBe(true);
  });

  test("rejects negative counts", () => {
    const r = XhsMetricsSchema.safeParse({ likes: -1 });
    expect(r.success).toBe(false);
  });
});

describe("computeDerived", () => {
  test("computes interaction_rate when all fields present", () => {
    const m = computeDerived({
      likes: 100,
      collects: 50,
      comments_count: 20,
      views: 10000,
    });
    expect(m.interaction_rate).toBe(0.017);
  });

  test("computes collect_rate when likes > 0", () => {
    const m = computeDerived({ likes: 100, collects: 50 });
    expect(m.collect_rate).toBe(0.5);
  });

  test("leaves derived undefined when inputs missing", () => {
    const m = computeDerived({ likes: 100 });
    expect(m.interaction_rate).toBeUndefined();
    expect(m.collect_rate).toBeUndefined();
  });

  test("avoids divide by zero when likes is 0", () => {
    const m = computeDerived({ likes: 0, collects: 50 });
    expect(m.collect_rate).toBeUndefined();
  });

  test("rounds collect_rate to 3 decimals (matches interaction_rate semantics)", () => {
    const m = computeDerived({ likes: 3, collects: 2 });
    expect(m.collect_rate).toBe(0.667);
  });
});
