import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { closeDb, openDb, type Db } from "../../src/db/connection.js";
import { runMigrations } from "../../src/db/migrator.js";
import { upsertAccount } from "../../src/db/accounts.js";
import { insertPost } from "../../src/db/posts.js";
import {
  recordAudit,
  listAuditsByPost,
} from "../../src/db/audit-history.js";
import type { XhsPost } from "../../src/schema/post.js";

function p(id: string): XhsPost {
  return {
    id,
    type: "graphic",
    title: "t",
    body: "",
    tags: [],
    images: [{ url: "https://x/c.jpg", is_cover: true }],
    author: { id: "u_1", handle: "@a", nickname: "A" },
    capturedAt: "2026-05-23T00:00:00Z",
    source: "paste",
  };
}

describe("audit_history repo", () => {
  let tmp: string;
  let db: Db;

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), "redbook-aud-"));
    db = openDb(join(tmp, "data.db"));
    runMigrations(db);
    upsertAccount(db, { id: "u_1", handle: "@a", nickname: "A" });
    insertPost(db, "u_1", p("n_1"));
  });

  afterEach(() => {
    closeDb(db);
    rmSync(tmp, { recursive: true, force: true });
  });

  test("recordAudit + listAuditsByPost roundtrip", () => {
    recordAudit(db, {
      id: "a1",
      account_id: "u_1",
      post_id: "n_1",
      result: { passed: true, score: 95, issues: [] },
      audited_at: "2026-05-23T01:00:00Z",
    });
    const list = listAuditsByPost(db, "n_1");
    expect(list.length).toBe(1);
    expect(list[0]?.result.score).toBe(95);
  });

  test("listAuditsByPost returns chronological order DESC", () => {
    recordAudit(db, {
      id: "a1",
      account_id: "u_1",
      post_id: "n_1",
      result: { passed: false, score: 50, issues: [] },
      audited_at: "2026-05-23T01:00:00Z",
    });
    recordAudit(db, {
      id: "a2",
      account_id: "u_1",
      post_id: "n_1",
      result: { passed: true, score: 90, issues: [] },
      audited_at: "2026-05-23T02:00:00Z",
    });
    const list = listAuditsByPost(db, "n_1");
    expect(list[0]?.id).toBe("a2");
  });
});
