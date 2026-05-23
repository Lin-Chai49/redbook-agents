import { z } from "zod";
import { XhsAuthorSchema } from "./author.js";

export const XhsCommentSentiment = z.enum(["positive", "neutral", "negative"]);
export const XhsCommentIntent = z.enum([
  "question",
  "praise",
  "complaint",
  "comparison",
  "other",
]);

export const XhsCommentSchema = z.object({
  id: z.string().min(1),
  post_id: z.string().min(1),
  author: XhsAuthorSchema,
  content: z.string(),
  reply_to: z.string().optional(),
  likes: z.number().int().nonnegative().optional(),
  timestamp: z.string().datetime(),
  sentiment: XhsCommentSentiment.optional(),
  intent: XhsCommentIntent.optional(),
});

export type XhsComment = z.infer<typeof XhsCommentSchema>;
