import { describe, expect, test } from "bun:test";
import {
  type Result,
  ok,
  err,
  isOk,
  isErr,
  type FetchError,
} from "../src/errors.js";

describe("Result helpers", () => {
  test("ok wraps a value", () => {
    const r: Result<number, string> = ok(42);
    expect(isOk(r)).toBe(true);
    if (isOk(r)) expect(r.value).toBe(42);
  });

  test("err wraps an error", () => {
    const r: Result<number, string> = err("nope");
    expect(isErr(r)).toBe(true);
    if (isErr(r)) expect(r.error).toBe("nope");
  });
});

describe("FetchError union", () => {
  test("network error has cause", () => {
    const e: FetchError = { kind: "network", cause: new Error("ECONNRESET") };
    expect(e.kind).toBe("network");
  });

  test("antibot error has signature", () => {
    const e: FetchError = { kind: "antibot", signature: "rate_limit_modal" };
    expect(e.kind).toBe("antibot");
  });

  test("timeout error has elapsed_ms", () => {
    const e: FetchError = { kind: "timeout", elapsed_ms: 30000 };
    expect(e.elapsed_ms).toBe(30000);
  });

  test("rate_limited_by_us has retry_after_ms", () => {
    const e: FetchError = {
      kind: "rate_limited_by_us",
      retry_after_ms: 3000,
    };
    expect(e.retry_after_ms).toBe(3000);
  });
});
