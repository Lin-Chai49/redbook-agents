import { z } from "zod";

export const ViralPatternSchema = z.object({
  source_post_id: z.string().min(1),
  title_pattern: z.string(),
  hook_strategy: z.string(),
  structure: z.array(z.string()),
  cta_type: z.string(),
  tag_distribution: z.object({
    core: z.number().int().nonnegative(),
    long_tail: z.number().int().nonnegative(),
  }),
  applicable_verticals: z.array(z.string()),
});

export type ViralPattern = z.infer<typeof ViralPatternSchema>;
