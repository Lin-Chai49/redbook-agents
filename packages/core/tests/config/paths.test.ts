import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolvePaths } from "../../src/config/paths.js";

describe("resolvePaths", () => {
  let tmp: string;

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), "redbook-test-"));
  });

  afterEach(() => {
    rmSync(tmp, { recursive: true, force: true });
  });

  test("uses REDBOOK_AGENTS_DATA_DIR env when set", () => {
    const p = resolvePaths({ env: { REDBOOK_AGENTS_DATA_DIR: tmp } });
    expect(p.root).toBe(tmp);
    expect(p.dbFile).toBe(join(tmp, "data.db"));
    expect(p.accountsDir).toBe(join(tmp, "accounts"));
    expect(p.sharedDir).toBe(join(tmp, "shared"));
    expect(p.cacheDir).toBe(join(tmp, "cache"));
    expect(p.logsDir).toBe(join(tmp, "logs"));
    expect(p.configFile).toBe(join(tmp, "config.json"));
  });

  test("falls back to ~/.redbook-agents when env not set", () => {
    const p = resolvePaths({ env: {}, home: "/home/alice" });
    expect(p.root).toBe("/home/alice/.redbook-agents");
  });

  test("accountDir returns per-account subdir", () => {
    const p = resolvePaths({ env: { REDBOOK_AGENTS_DATA_DIR: tmp } });
    expect(p.accountDir("@qiumei_lipstick")).toBe(
      join(tmp, "accounts", "@qiumei_lipstick"),
    );
  });

  test("kbDir returns per-account kb subdir", () => {
    const p = resolvePaths({ env: { REDBOOK_AGENTS_DATA_DIR: tmp } });
    expect(p.kbDir("@qiumei_lipstick")).toBe(
      join(tmp, "accounts", "@qiumei_lipstick", "kb"),
    );
  });

  test("account paths reject handles that leave the accounts directory", () => {
    const p = resolvePaths({ env: { REDBOOK_AGENTS_DATA_DIR: tmp } });
    expect(() => p.accountDir("..")).toThrow(/invalid account handle/);
    expect(() => p.accountDir("a/b")).toThrow(/invalid account handle/);
    expect(() => p.kbDir("../x")).toThrow(/invalid account handle/);
    expect(() => p.accountConfigFile("a\\b")).toThrow(/invalid account handle/);
    expect(p.accountConfigFile("@qiumei_lipstick")).toBe(
      join(tmp, "accounts", "@qiumei_lipstick", "config.json"),
    );
  });
});
