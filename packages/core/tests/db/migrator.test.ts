import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { closeDb, openDb, type Db } from "../../src/db/connection.js";
import { runMigrations } from "../../src/db/migrator.js";

function tableExists(db: Db, name: string): boolean {
  const row = db
    .query("SELECT name FROM sqlite_master WHERE type='table' AND name=?")
    .get(name);
  return row !== null;
}

describe("runMigrations", () => {
  let tmp: string;
  let db: Db;

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), "redbook-mig-"));
    db = openDb(join(tmp, "data.db"));
  });

  afterEach(() => {
    closeDb(db);
    rmSync(tmp, { recursive: true, force: true });
  });

  test("applies all pending migrations on fresh DB", () => {
    runMigrations(db);
    expect(tableExists(db, "accounts")).toBe(true);
    expect(tableExists(db, "posts")).toBe(true);
    expect(tableExists(db, "kb_entries")).toBe(true);
    expect(tableExists(db, "_migrations")).toBe(true);
  });

  test("is idempotent on second run", () => {
    runMigrations(db);
    runMigrations(db);
    const count = db
      .query("SELECT COUNT(*) AS n FROM _migrations")
      .get() as { n: number };
    expect(count.n).toBe(1);
  });

  test("records applied migration name", () => {
    runMigrations(db);
    const row = db
      .query("SELECT name FROM _migrations ORDER BY id ASC LIMIT 1")
      .get() as { name: string };
    expect(row.name).toBe("001_initial");
  });
});
