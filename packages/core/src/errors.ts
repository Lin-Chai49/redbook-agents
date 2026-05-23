export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export function ok<T>(value: T): { readonly ok: true; readonly value: T } {
  return { ok: true, value };
}

export function err<E>(error: E): { readonly ok: false; readonly error: E } {
  return { ok: false, error };
}

export function isOk<T, E>(
  r: Result<T, E>,
): r is { readonly ok: true; readonly value: T } {
  return r.ok;
}

export function isErr<T, E>(
  r: Result<T, E>,
): r is { readonly ok: false; readonly error: E } {
  return !r.ok;
}

export type FetchError =
  | { kind: "network"; cause: unknown }
  | { kind: "antibot"; signature: string }
  | { kind: "not_found" }
  | { kind: "timeout"; elapsed_ms: number }
  | { kind: "parse"; field: string }
  | { kind: "rate_limited_by_us"; retry_after_ms: number };
