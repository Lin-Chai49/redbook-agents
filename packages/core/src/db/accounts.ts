import type { Db } from "./connection.js";

export interface AccountRow {
  id: string;
  handle: string;
  nickname?: string;
  vertical?: string;
  profile_config?: unknown;
}

export function upsertAccount(db: Db, a: AccountRow): void {
  db.run(
    `INSERT INTO accounts (id, handle, nickname, vertical, profile_config)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       handle = excluded.handle,
       nickname = excluded.nickname,
       vertical = excluded.vertical,
       profile_config = excluded.profile_config`,
    [
      a.id,
      a.handle,
      a.nickname ?? null,
      a.vertical ?? null,
      a.profile_config !== undefined ? JSON.stringify(a.profile_config) : null,
    ],
  );
}

interface AccountRowRaw {
  id: string;
  handle: string;
  nickname: string | null;
  vertical: string | null;
  profile_config: string | null;
}

function hydrate(row: AccountRowRaw): AccountRow {
  return {
    id: row.id,
    handle: row.handle,
    ...(row.nickname !== null && { nickname: row.nickname }),
    ...(row.vertical !== null && { vertical: row.vertical }),
    ...(row.profile_config !== null && {
      profile_config: JSON.parse(row.profile_config),
    }),
  };
}

export function getAccountByHandle(
  db: Db,
  handle: string,
): AccountRow | undefined {
  const row = db
    .query("SELECT * FROM accounts WHERE handle = ?")
    .get(handle) as AccountRowRaw | null;
  return row ? hydrate(row) : undefined;
}

export function listAccounts(db: Db): AccountRow[] {
  const rows = db
    .query("SELECT * FROM accounts ORDER BY handle")
    .all() as AccountRowRaw[];
  return rows.map(hydrate);
}
