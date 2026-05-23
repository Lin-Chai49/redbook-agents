import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { closeDb, openDb, type Db } from "../../src/db/connection.js";
import { runMigrations } from "../../src/db/migrator.js";
import { upsertAccount } from "../../src/db/accounts.js";
import {
  insertPost,
  getPost,
  listPostsByAccount,
} from "../../src/db/posts.js";
import type { XhsPost } from "../../src/schema/post.js";

function samplePost(id: string): XhsPost {
  return {
    id,
    type: "graphic",
    title: "t",
    body: "b",
    tags: [],
    images: [{ url: "https://x.com/c.jpg", is_cover: true }],
    author: { id: "u_1", handle: "@qm", nickname: "Q" },
    capturedAt: "2026-05-23T00:00:00Z",
    source: "paste",
  };
}

describe("posts repo", () => {
  let tmp: string;
  let db: Db;

  beforeEach(() => {
    tmp = mkdtempSync(join(tmpdir(), "redbook-posts-"));
    db = openDb(join(tmp, "data.db"));
    runMigrations(db);
    upsertAccount(db, { id: "u_1", handle: "@qm", nickname: "Q" });
  });

  afterEach(() => {
    closeDb(db);
    rmSync(tmp, { recursive: true, force: true });
  });

  test("insertPost persists and getPost reads back round-tripped XhsPost", () => {
    const p = samplePost("n_1");
    insertPost(db, "u_1", p);
    const r = getPost(db, "n_1");
    expect(r?.post.title).toBe("t");
    expect(r?.account_id).toBe("u_1");
  });

  test("insertPost rejects unknown account_id (FK violation)", () => {
    expect(() => insertPost(db, "u_unknown", samplePost("n_x"))).toThrow();
  });

  test("listPostsByAccount filters correctly", () => {
    upsertAccount(db, { id: "u_2", handle: "@b", nickname: "B" });
    insertPost(db, "u_1", samplePost("n_1"));
    insertPost(db, "u_1", samplePost("n_2"));
    insertPost(db, "u_2", samplePost("n_3"));
    expect(listPostsByAccount(db, "u_1").length).toBe(2);
    expect(listPostsByAccount(db, "u_2").length).toBe(1);
  });
});
