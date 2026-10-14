import { homedir } from "node:os";
import { join } from "node:path";

export interface ResolvedPaths {
  readonly root: string;
  readonly dbFile: string;
  readonly accountsDir: string;
  readonly sharedDir: string;
  readonly cacheDir: string;
  readonly logsDir: string;
  readonly configFile: string;
  accountDir(handle: string): string;
  kbDir(handle: string): string;
  accountConfigFile(handle: string): string;
}

export interface ResolvePathsOptions {
  env?: Record<string, string | undefined>;
  home?: string;
}

function accountSegment(handle: string): string {
  if (
    handle.length === 0 ||
    handle === "." ||
    handle === ".." ||
    handle.includes("/") ||
    handle.includes("\\") ||
    handle.includes("\0")
  ) {
    throw new Error(`invalid account handle: ${JSON.stringify(handle)}`);
  }
  return handle;
}

export function resolvePaths(opts: ResolvePathsOptions = {}): ResolvedPaths {
  const env = opts.env ?? process.env;
  const home = opts.home ?? homedir();
  const root = env.REDBOOK_AGENTS_DATA_DIR ?? join(home, ".redbook-agents");
  const accountsDir = join(root, "accounts");
  return {
    root,
    dbFile: join(root, "data.db"),
    accountsDir,
    sharedDir: join(root, "shared"),
    cacheDir: join(root, "cache"),
    logsDir: join(root, "logs"),
    configFile: join(root, "config.json"),
    accountDir: (handle) => join(accountsDir, accountSegment(handle)),
    kbDir: (handle) => join(accountsDir, accountSegment(handle), "kb"),
    accountConfigFile: (handle) =>
      join(accountsDir, accountSegment(handle), "config.json"),
  };
}
