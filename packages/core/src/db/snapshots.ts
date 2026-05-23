import type { Db } from "./connection.js";

export interface Snapshot {
  id: string;
  account_id: string;
  captured_at: string;
  payload: unknown;
}

interface SnapshotRowRaw {
  id: string;
  account_id: string;
  captured_at: string;
  payload: string;
}

function hydrate(row: SnapshotRowRaw): Snapshot {
  return { ...row, payload: JSON.parse(row.payload) };
}

export function saveSnapshot(db: Db, snap: Snapshot): void {
  db.run(
    `INSERT INTO snapshots (id, account_id, captured_at, payload) VALUES (?, ?, ?, ?)`,
    [snap.id, snap.account_id, snap.captured_at, JSON.stringify(snap.payload)],
  );
}

export function latestSnapshot(
  db: Db,
  account_id: string,
): Snapshot | undefined {
  const row = db
    .query(
      "SELECT * FROM snapshots WHERE account_id = ? ORDER BY captured_at DESC LIMIT 1",
    )
    .get(account_id) as SnapshotRowRaw | null;
  return row ? hydrate(row) : undefined;
}

export function snapshotsSince(
  db: Db,
  account_id: string,
  cutoff_iso: string,
): Snapshot[] {
  const rows = db
    .query(
      "SELECT * FROM snapshots WHERE account_id = ? AND captured_at >= ? ORDER BY captured_at ASC",
    )
    .all(account_id, cutoff_iso) as SnapshotRowRaw[];
  return rows.map(hydrate);
}
