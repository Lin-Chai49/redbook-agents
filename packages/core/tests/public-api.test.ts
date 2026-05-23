import { describe, expect, test } from "bun:test";
import * as core from "../src/index.js";

describe("@redbook-agents/core public API", () => {
  test("exports CORE_VERSION", () => {
    expect(core.CORE_VERSION).toBe("0.1.0-alpha.0");
  });

  test("exports schema symbols", () => {
    expect(core.XhsPostSchema).toBeDefined();
    expect(core.AuditResultSchema).toBeDefined();
    expect(core.KbEntrySchema).toBeDefined();
  });

  test("exports DB symbols", () => {
    expect(core.openDb).toBeTypeOf("function");
    expect(core.runMigrations).toBeTypeOf("function");
    expect(core.insertPost).toBeTypeOf("function");
  });

  test("exports config symbols", () => {
    expect(core.resolvePaths).toBeTypeOf("function");
    expect(core.loadEffectiveConfig).toBeTypeOf("function");
    expect(core.DEFAULT_CONFIG).toBeDefined();
  });

  test("exports error helpers", () => {
    expect(core.ok).toBeTypeOf("function");
    expect(core.err).toBeTypeOf("function");
  });
});
