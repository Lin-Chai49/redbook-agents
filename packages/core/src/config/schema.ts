import { z } from "zod";

export const ProfileConfigSchema = z
  .object({
    sensitive: z
      .object({
        level: z.enum(["lenient", "standard", "strict"]).optional(),
      })
      .optional(),
    vision: z
      .object({
        provider: z.enum(["claude", "gemini", "openai", "local"]).optional(),
      })
      .optional(),
    fetch: z
      .object({
        rate_limit_ms: z.number().int().positive().optional(),
      })
      .optional(),
  })
  .partial();

export type ProfileConfig = z.infer<typeof ProfileConfigSchema>;

export interface EffectiveConfig {
  sensitive: { level: "lenient" | "standard" | "strict" };
  vision: { provider: "claude" | "gemini" | "openai" | "local" };
  fetch: { rate_limit_ms: number };
}

export const DEFAULT_CONFIG: EffectiveConfig = {
  sensitive: { level: "standard" },
  vision: { provider: "claude" },
  fetch: { rate_limit_ms: 3000 },
};
