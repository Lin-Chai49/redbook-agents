import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Db } from "./connection.js";

const here = dirname(fileURLToPath(import.meta.url));
const migrationsDir = join(here, "migrations");

function ensureMigrationsTable(db: Db): void {
  db.exec(
    "CREATE TABLE IF NOT EXISTS _migrations (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, applied_at TEXT NOT NULL)",
  );
}

function appliedNames(db: Db): Set<string> {
  const rows = db
    .query("SELECT name FROM _migrations")
    .all() as { name: string }[];
  return new Set(rows.map((r) => r.name));
}

export function runMigrations(db: Db): { applied: string[] } {
  ensureMigrationsTable(db);
  const applied = appliedNames(db);

  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const newlyApplied: string[] = [];
  for (const file of files) {
    const name = file.replace(/\.sql$/, "");
    if (applied.has(name)) continue;
    const sql = readFileSync(join(migrationsDir, file), "utf8");
    db.transaction(() => {
      db.exec(sql);
      db.run(
        "INSERT INTO _migrations (name, applied_at) VALUES (?, datetime('now'))",
        [name],
      );
    })();
    newlyApplied.push(name);
  }
  return { applied: newlyApplied };
}
