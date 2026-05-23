import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolvePaths } from "../../src/config/paths.js";
import { loadEffectiveConfig } from "../../src/config/loader.js";

describe("loadEffectiveConfig", () => {
  let tmp: string;

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), "redbook-loader-"));
  });

  afterEach(() => {
    rmSync(tmp, { recursive: true, force: true });
  });

  test("returns built-in defaults when no config files exist", () => {
    const paths = resolvePaths({ env: { REDBOOK_AGENTS_DATA_DIR: tmp } });
    const cfg = loadEffectiveConfig({ paths });
    expect(cfg.sensitive.level).toBe("standard");
    expect(cfg.vision.provider).toBe("claude");
  });

  test("profile config overrides defaults", () => {
    writeFileSync(
      join(tmp, "config.json"),
      JSON.stringify({ sensitive: { level: "strict" } }),
    );
    const paths = resolvePaths({ env: { REDBOOK_AGENTS_DATA_DIR: tmp } });
    const cfg = loadEffectiveConfig({ paths });
    expect(cfg.sensitive.level).toBe("strict");
    expect(cfg.vision.provider).toBe("claude");
  });

  test("account config overrides profile + defaults", () => {
    writeFileSync(
      join(tmp, "config.json"),
      JSON.stringify({
        sensitive: { level: "strict" },
        vision: { provider: "claude" },
      }),
    );
    const accDir = join(tmp, "accounts", "@qm");
    mkdirSync(accDir, { recursive: true });
    writeFileSync(
      join(accDir, "config.json"),
      JSON.stringify({ vision: { provider: "gemini" } }),
    );
    const paths = resolvePaths({ env: { REDBOOK_AGENTS_DATA_DIR: tmp } });
    const cfg = loadEffectiveConfig({ paths, account: "@qm" });
    expect(cfg.sensitive.level).toBe("strict");
    expect(cfg.vision.provider).toBe("gemini");
  });

  test("invalid profile config throws with helpful error", () => {
    writeFileSync(join(tmp, "config.json"), "{not valid json");
    const paths = resolvePaths({ env: { REDBOOK_AGENTS_DATA_DIR: tmp } });
    expect(() => loadEffectiveConfig({ paths })).toThrow(/config\.json/);
  });
});
