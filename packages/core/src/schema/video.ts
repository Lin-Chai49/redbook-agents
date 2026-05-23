import { z } from "zod";

export const XhsVideoSchema = z.object({
  url: z.string().url(),
  duration_ms: z.number().int().nonnegative(),
  thumbnail_url: z.string().url().optional(),
  transcript: z.string().optional(),
});

export type XhsVideo = z.infer<typeof XhsVideoSchema>;
