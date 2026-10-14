import type { Db } from "./connection.js";
import { KbEntrySchema, type KbEntry } from "../schema/kb.js";

interface KbRowRaw {
  id: string;
  account_id: string;
  category: string;
  title: string;
  content: string;
  embedding: Uint8Array | null;
  updated_at: string;
}

function hydrate(row: KbRowRaw): KbEntry {
  const obj = {
    id: row.id,
    account_id: row.account_id,
    category: row.category,
    title: row.title,
    content: row.content,
    embedding: row.embedding
      ? Array.from(new Float32Array(row.embedding.buffer))
      : undefined,
    updatedAt: row.updated_at,
  };
  return KbEntrySchema.parse(obj);
}

export function upsertKbEntry(
  db: Db,
  account_id: string,
  entry: KbEntry,
): void {
  if (entry.account_id !== account_id) {
    throw new Error(
      `account_id mismatch: parameter=${account_id} entry.account_id=${entry.account_id}`,
    );
  }
  const owner = db
    .query("SELECT account_id FROM kb_entries WHERE id = ?")
    .get(entry.id) as { account_id: string } | null;
  if (owner && owner.account_id !== account_id) {
    throw new Error(
      `kb entry ${entry.id} belongs to account ${owner.account_id}`,
    );
  }
  const embeddingBuf = entry.embedding
    ? new Uint8Array(new Float32Array(entry.embedding).buffer)
    : null;
  db.run(
    `INSERT INTO kb_entries (id, account_id, category, title, content, embedding, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       category = excluded.category,
       title = excluded.title,
       content = excluded.content,
       embedding = excluded.embedding,
       updated_at = excluded.updated_at`,
    [
      entry.id,
      account_id,
      entry.category,
      entry.title,
      entry.content,
      embeddingBuf,
      entry.updatedAt,
    ],
  );
}

export function listKbEntriesByAccount(db: Db, account_id: string): KbEntry[] {
  const rows = db
    .query(
      "SELECT * FROM kb_entries WHERE account_id = ? ORDER BY updated_at DESC",
    )
    .all(account_id) as KbRowRaw[];
  return rows.map(hydrate);
}

function literalLike(needle: string): string {
  const escaped = needle.replace(/[\\%_]/g, (ch) => `\\${ch}`);
  return `%${escaped}%`;
}

export function queryKbEntries(
  db: Db,
  account_id: string,
  needle: string,
): KbEntry[] {
  const like = literalLike(needle);
  const rows = db
    .query(
      "SELECT * FROM kb_entries WHERE account_id = ? AND (title LIKE ? ESCAPE '\\' OR content LIKE ? ESCAPE '\\')",
    )
    .all(account_id, like, like) as KbRowRaw[];
  return rows.map(hydrate);
}
