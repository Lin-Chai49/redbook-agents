import { z } from "zod";

export const AuditCategorySchema = z.enum([
  "sensitive",
  "leak",
  "industry",
  "platform_rule",
]);
export const AuditLevelSchema = z.enum(["critical", "high", "medium", "low"]);

export const AuditIssueSchema = z
  .object({
    category: AuditCategorySchema,
    level: AuditLevelSchema,
    matched_text: z.string(),
    position: z.object({
      start: z.number().int().nonnegative(),
      end: z.number().int().nonnegative(),
    }),
    rule_id: z.string().min(1),
    rule_name: z.string().min(1),
    suggestion: z.string().optional(),
  })
  .refine((v) => v.position.end >= v.position.start, {
    message: "position.end must be >= position.start",
    path: ["position"],
  });

export type AuditIssue = z.infer<typeof AuditIssueSchema>;

export const AuditResultSchema = z.object({
  passed: z.boolean(),
  score: z.number().min(0).max(100),
  issues: z.array(AuditIssueSchema),
  rewrite_suggestion: z.string().optional(),
});

export type AuditResult = z.infer<typeof AuditResultSchema>;
