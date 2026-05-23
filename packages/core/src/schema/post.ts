import { z } from "zod";
import { XhsImageSchema } from "./image.js";
import { XhsVideoSchema } from "./video.js";
import { XhsAuthorSchema } from "./author.js";
import { XhsMetricsSchema } from "./metrics.js";

export const XhsPostSourceSchema = z.enum(["paste", "browser", "csv", "api"]);
export type XhsPostSource = z.infer<typeof XhsPostSourceSchema>;

export const XhsPostSchema = z
  .object({
    id: z.string().min(1),
    url: z.string().url().optional(),
    type: z.enum(["graphic", "video"]),
    title: z.string(),
    body: z.string(),
    tags: z.array(z.string()),
    topics: z.array(z.string()).optional(),
    images: z.array(XhsImageSchema).min(1),
    video: XhsVideoSchema.optional(),
    author: XhsAuthorSchema,
    metrics: XhsMetricsSchema.optional(),
    publishedAt: z.string().datetime().optional(),
    capturedAt: z.string().datetime(),
    source: XhsPostSourceSchema,
    raw: z.record(z.string(), z.unknown()).optional(),
  })
  .refine((v) => v.type !== "video" || v.video !== undefined, {
    message: "Video posts must include a video field",
    path: ["video"],
  });

export type XhsPost = z.infer<typeof XhsPostSchema>;
