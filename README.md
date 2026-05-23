# redbook-agents

> Open-source AI agent skills for Xiaohongshu (小红书 / RedNote) operations.
> 面向小红书运营的开源 agent 技能集 — 创作、合规、分析、客服全链路。

**Status:** Alpha. v0.1.0-alpha.0 — Foundation only (no user-facing skills yet).

## Compatibility

Works on any platform supporting the [agentskills.io](https://agentskills.io) `SKILL.md` standard:

- [Claude Code](https://claude.com/claude-code)
- [OpenClaw](https://github.com/thedotmack/openclaw)
- [hermes-agent](https://github.com/NousResearch/hermes-agent)

## Packages

This is a Bun workspaces monorepo:

- `@redbook-agents/core` — schemas, DB, config (this release)

Future packages: `mcp-server`, `cli`, `skills`.

## Disclaimer

This project is for **learning and research** only. Users are responsible for evaluating compliance with the target platform's Terms of Service. Maintainers accept no liability for usage outcomes. We **do not** ship cookies, sessions, credential bundles, CAPTCHA solvers, or anti-bot bypass code. Browser-based features require users to bring their own authenticated browser session.

## License

MIT — see [LICENSE](./LICENSE).
