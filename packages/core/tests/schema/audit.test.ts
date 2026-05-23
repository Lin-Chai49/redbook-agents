import { describe, expect, test } from "bun:test";
import {
  AuditIssueSchema,
  AuditResultSchema,
} from "../../src/schema/audit.js";

const issue = {
  category: "sensitive",
  level: "high",
  matched_text: "最便宜",
  position: { start: 12, end: 15 },
  rule_id: "T2.adlaw.absolute.001",
  rule_name: "广告法绝对化用语",
  suggestion: "考虑改为 '价格友好' 或 '高性价比'",
};

describe("AuditIssueSchema", () => {
  test("accepts valid issue", () => {
    expect(AuditIssueSchema.safeParse(issue).success).toBe(true);
  });

  test("rejects unknown category", () => {
    expect(
      AuditIssueSchema.safeParse({ ...issue, category: "racism" }).success,
    ).toBe(false);
  });

  test("rejects unknown level", () => {
    expect(
      AuditIssueSchema.safeParse({ ...issue, level: "extreme" }).success,
    ).toBe(false);
  });

  test("rejects position with start > end", () => {
    expect(
      AuditIssueSchema.safeParse({
        ...issue,
        position: { start: 20, end: 5 },
      }).success,
    ).toBe(false);
  });
});

describe("AuditResultSchema", () => {
  test("accepts passed result with no issues", () => {
    const r = AuditResultSchema.safeParse({
      passed: true,
      score: 100,
      issues: [],
    });
    expect(r.success).toBe(true);
  });

  test("accepts failed result with issues + rewrite_suggestion", () => {
    const r = AuditResultSchema.safeParse({
      passed: false,
      score: 65,
      issues: [issue],
      rewrite_suggestion: "改后正文…",
    });
    expect(r.success).toBe(true);
  });

  test("rejects score out of 0-100", () => {
    const r = AuditResultSchema.safeParse({
      passed: true,
      score: 150,
      issues: [],
    });
    expect(r.success).toBe(false);
  });
});
