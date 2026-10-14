import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { closeDb, openDb, type Db } from "../../src/db/connection.js";
import { runMigrations } from "../../src/db/migrator.js";
import { upsertAccount } from "../../src/db/accounts.js";
import {
  upsertDailyMetrics,
  getDailyMetrics,
  listDailyMetrics,
} from "../../src/db/metrics-daily.js";

describe("metrics_daily repo", () => {
  let tmp: string;
  let db: Db;

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), "redbook-met-"));
    db = openDb(join(tmp, "data.db"));
    runMigrations(db);
    upsertAccount(db, { id: "u_1", handle: "@a", nickname: "A" });
  });

  afterEach(() => {
    closeDb(db);
    rmSync(tmp, { recursive: true, force: true });
  });

  test("upsert idempotent on (account_id, date) primary key", () => {
    upsertDailyMetrics(db, {
      account_id: "u_1",
      date: "2026-05-22",
      follower_count: 100,
      total_likes: 500,
      total_collects: 200,
      total_comments: 50,
    });
    upsertDailyMetrics(db, {
      account_id: "u_1",
      date: "2026-05-22",
      follower_count: 120,
      total_likes: 600,
      total_collects: 250,
      total_comments: 60,
    });
    const m = getDailyMetrics(db, "u_1", "2026-05-22");
    expect(m?.follower_count).toBe(120);
    expect(m?.total_likes).toBe(600);
  });

  test("omitted counters stay when the same day is written again", () => {
    upsertDailyMetrics(db, {
      account_id: "u_1",
      date: "2026-05-22",
      follower_count: 100,
      total_likes: 500,
      total_collects: 200,
      total_comments: 50,
    });
    upsertDailyMetrics(db, {
      account_id: "u_1",
      date: "2026-05-22",
      follower_count: 110,
    });
    const m = getDailyMetrics(db, "u_1", "2026-05-22");
    expect(m?.follower_count).toBe(110);
    expect(m?.total_likes).toBe(500);
    expect(m?.total_collects).toBe(200);
    expect(m?.total_comments).toBe(50);
  });

  test("listDailyMetrics filters by date range", () => {
    upsertDailyMetrics(db, {
      account_id: "u_1",
      date: "2026-05-20",
      follower_count: 100,
    });
    upsertDailyMetrics(db, {
      account_id: "u_1",
      date: "2026-05-22",
      follower_count: 110,
    });
    upsertDailyMetrics(db, {
      account_id: "u_1",
      date: "2026-05-24",
      follower_count: 120,
    });
    const range = listDailyMetrics(db, "u_1", "2026-05-21", "2026-05-23");
    expect(range.length).toBe(1);
    expect(range[0]?.date).toBe("2026-05-22");
  });
});
