import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openDb, closeDb } from "../../src/db/connection.js";

describe("openDb", () => {
  let tmp: string;

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), "redbook-db-"));
  });

  afterEach(() => {
    rmSync(tmp, { recursive: true, force: true });
  });

  test("creates parent directory if missing", () => {
    const path = join(tmp, "nested", "deep", "data.db");
    const db = openDb(path);
    expect(existsSync(path)).toBe(true);
    closeDb(db);
  });

  test("returns a usable bun:sqlite Database", () => {
    const db = openDb(join(tmp, "data.db"));
    db.run("CREATE TABLE x (id INTEGER)");
    db.run("INSERT INTO x (id) VALUES (1)");
    const row = db.query("SELECT id FROM x").get() as { id: number };
    expect(row.id).toBe(1);
    closeDb(db);
  });

  test("opens existing database without overwriting", () => {
    const path = join(tmp, "data.db");
    const db1 = openDb(path);
    db1.run("CREATE TABLE x (v TEXT)");
    db1.run("INSERT INTO x VALUES ('hello')");
    closeDb(db1);

    const db2 = openDb(path);
    const row = db2.query("SELECT v FROM x").get() as { v: string };
    expect(row.v).toBe("hello");
    closeDb(db2);
  });
});
