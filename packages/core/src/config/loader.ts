import { existsSync, readFileSync } from "node:fs";
import type { ResolvedPaths } from "./paths.js";
import {
  DEFAULT_CONFIG,
  ProfileConfigSchema,
  type EffectiveConfig,
  type ProfileConfig,
} from "./schema.js";

export interface LoadOptions {
  paths: ResolvedPaths;
  account?: string;
}

function readJson(path: string, label: string): unknown {
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch (cause) {
    throw new Error(`Failed to read ${label} at ${path}: ${String(cause)}`);
  }
  try {
    return JSON.parse(text);
  } catch (cause) {
    throw new Error(`Invalid JSON in ${label} (${path}): ${String(cause)}`);
  }
}

function parseConfig(raw: unknown, path: string): ProfileConfig {
  const r = ProfileConfigSchema.safeParse(raw);
  if (!r.success) {
    throw new Error(
      `Invalid config at ${path}: ${r.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; ")}`,
    );
  }
  return r.data;
}

export function loadEffectiveConfig(opts: LoadOptions): EffectiveConfig {
  const { paths, account } = opts;

  const profile: ProfileConfig = existsSync(paths.configFile)
    ? parseConfig(
        readJson(paths.configFile, "profile config"),
        paths.configFile,
      )
    : {};

  const accountCfg: ProfileConfig =
    account && existsSync(paths.accountConfigFile(account))
      ? parseConfig(
          readJson(paths.accountConfigFile(account), "account config"),
          paths.accountConfigFile(account),
        )
      : {};

  return {
    sensitive: {
      level:
        accountCfg.sensitive?.level ??
        profile.sensitive?.level ??
        DEFAULT_CONFIG.sensitive.level,
    },
    vision: {
      provider:
        accountCfg.vision?.provider ??
        profile.vision?.provider ??
        DEFAULT_CONFIG.vision.provider,
    },
    fetch: {
      rate_limit_ms:
        accountCfg.fetch?.rate_limit_ms ??
        profile.fetch?.rate_limit_ms ??
        DEFAULT_CONFIG.fetch.rate_limit_ms,
    },
  };
}
