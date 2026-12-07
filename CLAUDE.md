# AirGap website — instructions for Claude

Read `WEBSITE_CONTEXT.md` first. Key rules:

- Static site, no framework. Do not introduce a framework or build step without an approved roadmap item.
- Work on a branch; never push to `main` or deploy to production without Danny's explicit approval.
- Every security or privacy claim on the site must be traceable to verified app behaviour (see the claims register in `WEBSITE_AUDIT.md`). Never add new claims on your own.
- Never accept changed visual baselines (`--update-snapshots`) without a human reviewing the diff.
- No active security scanning of production. No paid services without approval.
- Keep this repo free of secrets and of anything from the app/licensing infrastructure.
- Use the website subagents in `.claude/agents/` and get an independent review (`website-reviewer`) before major design changes.
