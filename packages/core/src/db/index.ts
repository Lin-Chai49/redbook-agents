export { openDb, closeDb, type Db } from "./connection.js";
export { runMigrations } from "./migrator.js";
export {
  upsertAccount,
  getAccountByHandle,
  listAccounts,
  type AccountRow,
} from "./accounts.js";
export {
  insertPost,
  getPost,
  listPostsByAccount,
  type StoredPost,
} from "./posts.js";
export {
  upsertKbEntry,
  listKbEntriesByAccount,
  queryKbEntries,
} from "./kb-entries.js";
export {
  saveSnapshot,
  latestSnapshot,
  snapshotsSince,
  type Snapshot,
} from "./snapshots.js";
export {
  recordAudit,
  listAuditsByPost,
  type AuditRecord,
} from "./audit-history.js";
export {
  upsertDailyMetrics,
  getDailyMetrics,
  listDailyMetrics,
  type DailyMetrics,
} from "./metrics-daily.js";
