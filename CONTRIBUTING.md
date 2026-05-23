# Contributing to redbook-agents

Thanks for considering a contribution. This project is in early alpha — the foundation is in, but most of the user-facing surface (skills, MCP server, CLI) is still ahead.

## Quick start

```bash
git clone https://github.com/Lin-Chai49/redbook-agents.git
cd redbook-agents
bun install
bun test
```

Requirements: **Bun ≥ 1.2** (we use `bun:sqlite` and `bun:test` directly).

## Development workflow

We use a Bun workspaces monorepo. The single shipping package today is `@redbook-agents/core`.

```bash
bun --workspaces run typecheck   # tsc --noEmit (strict mode)
bun test                         # 88 tests, ~130ms
bun --workspaces run build       # builds packages/core/dist/
bunx prettier --check .          # formatting gate
bunx prettier --write .          # auto-format
```

All four gates must pass before opening a PR — CI enforces them.

## TDD is the default

Every feature lands as **failing test → minimum impl → passing test → commit**. New code without a corresponding test gets requested-changes. See any existing module (e.g. `packages/core/src/schema/post.ts` + `packages/core/tests/schema/post.test.ts`) for the pattern.

## Branching & commits

- Branch from `main`. PRs target `main`.
- Conventional commit prefixes: `feat(scope)`, `fix(scope)`, `chore`, `docs`, `ci`, `refactor`, `test`.
- Keep commits small and atomic — one logical change per commit.

## What we do not accept

- Code that bypasses platform anti-bot detection (CAPTCHA solvers, fingerprint spoofing, session sharing). This is a learning/research project — please respect target platforms' Terms of Service.
- Bundled cookies, sessions, or third-party API credentials.
- Dependencies with restrictive (non-OSI) licenses.

## Sensitive word library (`data/sensitive-words/`)

When this lands (Plan 3), new entries must include source attribution and at least one positive + one negative test case. False-positive rate is a CI metric.

## Roadmap

See [`README.md`](./README.md) for the current state and the upcoming sub-plans (adapters → audit engine → CLI → MCP server → skills → installers).

## Code of conduct

Be kind. Assume good faith. We will not engage with personal attacks, harassment, or off-topic discussion in issues/PRs.
