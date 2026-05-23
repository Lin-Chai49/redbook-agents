CREATE TABLE accounts (
  id             TEXT PRIMARY KEY,
  handle         TEXT NOT NULL UNIQUE,
  nickname       TEXT,
  vertical       TEXT,
  profile_config TEXT  -- JSON
);

CREATE TABLE posts (
  id          TEXT PRIMARY KEY,
  account_id  TEXT NOT NULL REFERENCES accounts(id),
  payload     TEXT NOT NULL,             -- JSON of XhsPost
  captured_at TEXT NOT NULL              -- ISO 8601
);
CREATE INDEX idx_posts_account ON posts(account_id);

CREATE TABLE comments (
  id      TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES posts(id),
  payload TEXT NOT NULL                  -- JSON of XhsComment
);

CREATE TABLE kb_entries (
  id         TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id),
  category   TEXT NOT NULL,
  title      TEXT NOT NULL,
  content    TEXT NOT NULL,
  embedding  BLOB,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_kb_account ON kb_entries(account_id);

CREATE TABLE audit_history (
  id         TEXT PRIMARY KEY,
  account_id TEXT REFERENCES accounts(id),
  post_id    TEXT REFERENCES posts(id),
  result     TEXT NOT NULL,
  audited_at TEXT NOT NULL
);
CREATE INDEX idx_audit_post ON audit_history(post_id);

CREATE TABLE snapshots (
  id          TEXT PRIMARY KEY,
  account_id  TEXT NOT NULL REFERENCES accounts(id),
  captured_at TEXT NOT NULL,
  payload     TEXT NOT NULL
);
CREATE INDEX idx_snapshots_account_time ON snapshots(account_id, captured_at);

CREATE TABLE metrics_daily (
  account_id      TEXT NOT NULL REFERENCES accounts(id),
  date            TEXT NOT NULL,
  follower_count  INTEGER,
  total_likes     INTEGER,
  total_collects  INTEGER,
  total_comments  INTEGER,
  PRIMARY KEY (account_id, date)
);

CREATE TABLE IF NOT EXISTS _migrations (
  id        INTEGER PRIMARY KEY,
  name      TEXT NOT NULL UNIQUE,
  applied_at TEXT NOT NULL
);
