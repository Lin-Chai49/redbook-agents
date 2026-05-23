import { z } from "zod";

export const XhsImageSchema = z
  .object({
    url: z.string().url().optional(),
    local_path: z.string().min(1).optional(),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
    is_cover: z.boolean(),
    ocr_text: z.string().optional(),
    detected_elements: z.array(z.string()).optional(),
  })
  .refine((v) => v.url !== undefined || v.local_path !== undefined, {
    message: "Image must have either url or local_path",
  });

export type XhsImage = z.infer<typeof XhsImageSchema>;
