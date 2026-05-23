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
    accountDir: (handle) => join(accountsDir, handle),
    kbDir: (handle) => join(accountsDir, handle, "kb"),
    accountConfigFile: (handle) =>
      join(accountsDir, handle, "config.json"),
  };
}
