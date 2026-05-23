import { describe, expect, test } from "bun:test";
import * as schema from "../../src/schema/index.js";

describe("schema barrel", () => {
  test("exports all expected symbols", () => {
    const expected = [
      "XhsImageSchema",
      "XhsVideoSchema",
      "XhsAuthorSchema",
      "XhsMetricsSchema",
      "computeDerived",
      "XhsPostSchema",
      "XhsPostSourceSchema",
      "XhsCommentSchema",
      "XhsCommentSentiment",
      "XhsCommentIntent",
      "AuditIssueSchema",
      "AuditResultSchema",
      "AuditCategorySchema",
      "AuditLevelSchema",
      "ViralPatternSchema",
      "KbEntrySchema",
      "KbCategorySchema",
    ];
    for (const name of expected) {
      expect(schema).toHaveProperty(name);
    }
  });
});
