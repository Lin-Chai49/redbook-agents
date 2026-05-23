import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { closeDb, openDb, type Db } from "../../src/db/connection.js";
import { runMigrations } from "../../src/db/migrator.js";
import { upsertAccount } from "../../src/db/accounts.js";
import {
  saveSnapshot,
  latestSnapshot,
  snapshotsSince,
} from "../../src/db/snapshots.js";

describe("snapshots repo", () => {
  let tmp: string;
  let db: Db;

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), "redbook-snap-"));
    db = openDb(join(tmp, "data.db"));
    runMigrations(db);
    upsertAccount(db, { id: "u_1", handle: "@a", nickname: "A" });
  });

  afterEach(() => {
    closeDb(db);
    rmSync(tmp, { recursive: true, force: true });
  });

  test("saveSnapshot + latestSnapshot roundtrip", () => {
    saveSnapshot(db, {
      id: "s1",
      account_id: "u_1",
      captured_at: "2026-05-22T00:00:00Z",
      payload: { note_count: 5 },
    });
    saveSnapshot(db, {
      id: "s2",
      account_id: "u_1",
      captured_at: "2026-05-23T00:00:00Z",
      payload: { note_count: 7 },
    });
    const last = latestSnapshot(db, "u_1");
    expect(last?.payload).toEqual({ note_count: 7 });
  });

  test("snapshotsSince filters by captured_at >= cutoff", () => {
    saveSnapshot(db, {
      id: "s1",
      account_id: "u_1",
      captured_at: "2026-05-20T00:00:00Z",
      payload: {},
    });
    saveSnapshot(db, {
      id: "s2",
      account_id: "u_1",
      captured_at: "2026-05-22T00:00:00Z",
      payload: {},
    });
    const recent = snapshotsSince(db, "u_1", "2026-05-21T00:00:00Z");
    expect(recent.length).toBe(1);
    expect(recent[0]?.id).toBe("s2");
  });
});
