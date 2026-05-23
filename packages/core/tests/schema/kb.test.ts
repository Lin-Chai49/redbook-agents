import { describe, expect, test } from "bun:test";
import { KbEntrySchema } from "../../src/schema/kb.js";

const sample = {
  id: "kb_1",
  account_id: "@qiumei_lipstick",
  category: "product",
  title: "口红 #06 色号",
  content: "豆沙色，适合黄皮，雾面质地……",
  updatedAt: "2026-05-22T10:00:00Z",
};

describe("KbEntrySchema", () => {
  test("accepts minimal entry", () => {
    expect(KbEntrySchema.safeParse(sample).success).toBe(true);
  });

  test("accepts entry with embedding", () => {
    expect(
      KbEntrySchema.safeParse({ ...sample, embedding: [0.1, 0.2, 0.3] })
        .success,
    ).toBe(true);
  });

  test("rejects unknown category", () => {
    expect(
      KbEntrySchema.safeParse({ ...sample, category: "internal_memo" }).success,
    ).toBe(false);
  });

  test("requires non-empty account_id", () => {
    expect(KbEntrySchema.safeParse({ ...sample, account_id: "" }).success).toBe(
      false,
    );
  });
});
