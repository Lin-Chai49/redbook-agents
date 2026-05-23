import { z } from "zod";

export const KbCategorySchema = z.enum([
  "product",
  "policy",
  "faq",
  "brand_voice",
]);

export const KbEntrySchema = z.object({
  id: z.string().min(1),
  account_id: z.string().min(1),
  category: KbCategorySchema,
  title: z.string().min(1),
  content: z.string(),
  embedding: z.array(z.number()).optional(),
  updatedAt: z.string().datetime(),
});

export type KbEntry = z.infer<typeof KbEntrySchema>;
