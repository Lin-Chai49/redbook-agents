import { z } from "zod";

export const XhsAuthorSchema = z.object({
  id: z.string().min(1),
  handle: z.string().min(1),
  nickname: z.string().min(1),
  bio: z.string().optional(),
  follower_count: z.number().int().nonnegative().optional(),
  vertical: z.string().optional(),
});

export type XhsAuthor = z.infer<typeof XhsAuthorSchema>;
