import type { Db } from "./connection.js";

export interface DailyMetrics {
  account_id: string;
  date: string; // YYYY-MM-DD
  follower_count?: number;
  total_likes?: number;
  total_collects?: number;
  total_comments?: number;
}

interface DailyMetricsRowRaw {
  account_id: string;
  date: string;
  follower_count: number | null;
  total_likes: number | null;
  total_collects: number | null;
  total_comments: number | null;
}

function hydrate(row: DailyMetricsRowRaw): DailyMetrics {
  return {
    account_id: row.account_id,
    date: row.date,
    ...(row.follower_count !== null && { follower_count: row.follower_count }),
    ...(row.total_likes !== null && { total_likes: row.total_likes }),
    ...(row.total_collects !== null && { total_collects: row.total_collects }),
    ...(row.total_comments !== null && { total_comments: row.total_comments }),
  };
}

export function upsertDailyMetrics(db: Db, m: DailyMetrics): void {
  db.run(
    `INSERT INTO metrics_daily (account_id, date, follower_count, total_likes, total_collects, total_comments)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(account_id, date) DO UPDATE SET
       follower_count = COALESCE(excluded.follower_count, metrics_daily.follower_count),
       total_likes = COALESCE(excluded.total_likes, metrics_daily.total_likes),
       total_collects = COALESCE(excluded.total_collects, metrics_daily.total_collects),
       total_comments = COALESCE(excluded.total_comments, metrics_daily.total_comments)`,
    [
      m.account_id,
      m.date,
      m.follower_count ?? null,
      m.total_likes ?? null,
      m.total_collects ?? null,
      m.total_comments ?? null,
    ],
  );
}

export function getDailyMetrics(
  db: Db,
  account_id: string,
  date: string,
): DailyMetrics | undefined {
  const row = db
    .query("SELECT * FROM metrics_daily WHERE account_id = ? AND date = ?")
    .get(account_id, date) as DailyMetricsRowRaw | null;
  return row ? hydrate(row) : undefined;
}

export function listDailyMetrics(
  db: Db,
  account_id: string,
  from_date: string,
  to_date: string,
): DailyMetrics[] {
  const rows = db
    .query(
      "SELECT * FROM metrics_daily WHERE account_id = ? AND date BETWEEN ? AND ? ORDER BY date ASC",
    )
    .all(account_id, from_date, to_date) as DailyMetricsRowRaw[];
  return rows.map(hydrate);
}
