import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { closeDb, openDb, type Db } from "../../src/db/connection.js";
import { runMigrations } from "../../src/db/migrator.js";
import {
  upsertAccount,
  getAccountByHandle,
  listAccounts,
} from "../../src/db/accounts.js";

describe("accounts repo", () => {
  let tmp: string;
  let db: Db;

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), "redbook-acc-"));
    db = openDb(join(tmp, "data.db"));
    runMigrations(db);
  });

  afterEach(() => {
    closeDb(db);
    rmSync(tmp, { recursive: true, force: true });
  });

  test("upsert creates a new account", () => {
    upsertAccount(db, {
      id: "u_1",
      handle: "@qiumei_lipstick",
      nickname: "秋梅",
      vertical: "beauty",
    });
    const a = getAccountByHandle(db, "@qiumei_lipstick");
    expect(a?.id).toBe("u_1");
    expect(a?.nickname).toBe("秋梅");
  });

  test("upsert updates existing account by id", () => {
    upsertAccount(db, { id: "u_1", handle: "@qm", nickname: "v1" });
    upsertAccount(db, { id: "u_1", handle: "@qm", nickname: "v2" });
    const a = getAccountByHandle(db, "@qm");
    expect(a?.nickname).toBe("v2");
  });

  test("listAccounts returns all", () => {
    upsertAccount(db, { id: "u_1", handle: "@a", nickname: "A" });
    upsertAccount(db, { id: "u_2", handle: "@b", nickname: "B" });
    const all = listAccounts(db);
    expect(all.length).toBe(2);
  });
});
