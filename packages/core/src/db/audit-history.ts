import type { Db } from "./connection.js";
import { AuditResultSchema, type AuditResult } from "../schema/audit.js";

export interface AuditRecord {
  id: string;
  account_id?: string;
  post_id?: string;
  result: AuditResult;
  audited_at: string;
}

interface AuditRowRaw {
  id: string;
  account_id: string | null;
  post_id: string | null;
  result: string;
  audited_at: string;
}

function hydrate(row: AuditRowRaw): AuditRecord {
  return {
    id: row.id,
    ...(row.account_id !== null && { account_id: row.account_id }),
    ...(row.post_id !== null && { post_id: row.post_id }),
    result: AuditResultSchema.parse(JSON.parse(row.result)),
    audited_at: row.audited_at,
  };
}

export function recordAudit(db: Db, rec: AuditRecord): void {
  db.run(
    `INSERT INTO audit_history (id, account_id, post_id, result, audited_at)
     VALUES (?, ?, ?, ?, ?)`,
    [
      rec.id,
      rec.account_id ?? null,
      rec.post_id ?? null,
      JSON.stringify(rec.result),
      rec.audited_at,
    ],
  );
}

export function listAuditsByPost(db: Db, post_id: string): AuditRecord[] {
  const rows = db
    .query(
      "SELECT * FROM audit_history WHERE post_id = ? ORDER BY audited_at DESC",
    )
    .all(post_id) as AuditRowRaw[];
  return rows.map(hydrate);
}
