import { z } from "zod";

export const XhsMetricsSchema = z.object({
  likes: z.number().int().nonnegative().optional(),
  collects: z.number().int().nonnegative().optional(),
  comments_count: z.number().int().nonnegative().optional(),
  shares: z.number().int().nonnegative().optional(),
  views: z.number().int().nonnegative().optional(),
  interaction_rate: z.number().nonnegative().optional(),
  collect_rate: z.number().nonnegative().optional(),
});

export type XhsMetrics = z.infer<typeof XhsMetricsSchema>;

export function computeDerived(m: XhsMetrics): XhsMetrics {
  const out: XhsMetrics = { ...m };
  if (
    m.likes !== undefined &&
    m.collects !== undefined &&
    m.comments_count !== undefined &&
    m.views !== undefined &&
    m.views > 0
  ) {
    const rate = (m.likes + m.collects + m.comments_count) / m.views;
    out.interaction_rate = Math.round(rate * 1000) / 1000;
  }
  if (m.likes !== undefined && m.collects !== undefined && m.likes > 0) {
    const rate = m.collects / m.likes;
    out.collect_rate = Math.round(rate * 1000) / 1000;
  }
  return out;
}
