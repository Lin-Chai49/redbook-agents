import { describe, expect, test } from "bun:test";
import { CORE_VERSION } from "../src/index.js";

describe("@redbook-agents/core", () => {
  test("exports CORE_VERSION", () => {
    expect(CORE_VERSION).toBe("0.1.0-alpha.0");
  });
});
