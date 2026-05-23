import type { Db } from "./connection.js";
import { XhsPostSchema, type XhsPost } from "../schema/post.js";

export interface StoredPost {
  account_id: string;
  post: XhsPost;
}

export function insertPost(
  db: Db,
  account_id: string,
  post: XhsPost,
): void {
  db.run(
    `INSERT INTO posts (id, account_id, payload, captured_at) VALUES (?, ?, ?, ?)`,
    [post.id, account_id, JSON.stringify(post), post.capturedAt],
  );
}

interface PostRowRaw {
  id: string;
  account_id: string;
  payload: string;
  captured_at: string;
}

function hydrate(row: PostRowRaw): StoredPost {
  const parsed = XhsPostSchema.parse(JSON.parse(row.payload));
  return { account_id: row.account_id, post: parsed };
}

export function getPost(db: Db, id: string): StoredPost | undefined {
  const row = db
    .query("SELECT * FROM posts WHERE id = ?")
    .get(id) as PostRowRaw | null;
  return row ? hydrate(row) : undefined;
}

export function listPostsByAccount(db: Db, account_id: string): StoredPost[] {
  const rows = db
    .query("SELECT * FROM posts WHERE account_id = ? ORDER BY captured_at DESC")
    .all(account_id) as PostRowRaw[];
  return rows.map(hydrate);
}
