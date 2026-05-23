import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { closeDb, openDb, type Db } from "../../src/db/connection.js";
import { runMigrations } from "../../src/db/migrator.js";
import { upsertAccount } from "../../src/db/accounts.js";
import {
  upsertKbEntry,
  listKbEntriesByAccount,
  queryKbEntries,
} from "../../src/db/kb-entries.js";

describe("kb_entries repo", () => {
  let tmp: string;
  let db: Db;

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), "redbook-kb-"));
    db = openDb(join(tmp, "data.db"));
    runMigrations(db);
    upsertAccount(db, { id: "u_1", handle: "@a", nickname: "A" });
    upsertAccount(db, { id: "u_2", handle: "@b", nickname: "B" });
  });

  afterEach(() => {
    closeDb(db);
    rmSync(tmp, { recursive: true, force: true });
  });

  test("upsert + list works for one account", () => {
    upsertKbEntry(db, "u_1", {
      id: "kb1",
      account_id: "u_1",
      category: "product",
      title: "口红 #06",
      content: "豆沙色",
      updatedAt: "2026-05-23T00:00:00Z",
    });
    const entries = listKbEntriesByAccount(db, "u_1");
    expect(entries.length).toBe(1);
    expect(entries[0]?.title).toBe("口红 #06");
  });

  test("listKbEntriesByAccount strictly isolates by account_id", () => {
    upsertKbEntry(db, "u_1", {
      id: "kb1",
      account_id: "u_1",
      category: "product",
      title: "A 商品",
      content: "...",
      updatedAt: "2026-05-23T00:00:00Z",
    });
    upsertKbEntry(db, "u_2", {
      id: "kb2",
      account_id: "u_2",
      category: "product",
      title: "B 商品",
      content: "...",
      updatedAt: "2026-05-23T00:00:00Z",
    });
    expect(listKbEntriesByAccount(db, "u_1")[0]?.title).toBe("A 商品");
    expect(listKbEntriesByAccount(db, "u_2")[0]?.title).toBe("B 商品");
  });

  test("upsertKbEntry rejects mismatched account_id parameter vs entry.account_id", () => {
    expect(() =>
      upsertKbEntry(db, "u_1", {
        id: "kb1",
        account_id: "u_2",
        category: "product",
        title: "x",
        content: "y",
        updatedAt: "2026-05-23T00:00:00Z",
      }),
    ).toThrow(/account_id mismatch/);
  });

  test("queryKbEntries supports text search within account", () => {
    upsertKbEntry(db, "u_1", {
      id: "kb1",
      account_id: "u_1",
      category: "product",
      title: "豆沙色口红",
      content: "适合黄皮",
      updatedAt: "2026-05-23T00:00:00Z",
    });
    upsertKbEntry(db, "u_1", {
      id: "kb2",
      account_id: "u_1",
      category: "faq",
      title: "退换政策",
      content: "7 天内可退换",
      updatedAt: "2026-05-23T00:00:00Z",
    });
    const hits = queryKbEntries(db, "u_1", "退换");
    expect(hits.length).toBe(1);
    expect(hits[0]?.id).toBe("kb2");
  });
});
