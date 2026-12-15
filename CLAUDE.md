# AirGap website — instructions for Claude

Read `WEBSITE_CONTEXT.md` first. Key rules:

- The site is `web/`: Next.js static export (`output: 'export'`), chosen 2026-12-15 when Danny made the red AIR/GAP preview the design basis and left technical decisions to Claude. It must stay a static export: no server code, no runtime services, no third-party requests. The old single-page site (`index.html` in the root) stays untouched until launch.
- Read `web/README.md` (structure, indexing switch, launch checklist).
- Work on a branch; never push to `main` or deploy to production without Danny's explicit approval.
- Every security or privacy claim on the site must be traceable to verified app behaviour (see the claims register in `WEBSITE_AUDIT.md`). Never add new claims on your own.
- Keep `noindex` until launch; launch = `NEXT_PUBLIC_INDEXING=1`, only with Danny's approval.
- Never accept changed visual baselines (`--update-snapshots`) without a human reviewing the diff.
- No active security scanning of production. No paid services without approval.
- Keep this repo free of secrets and of anything from the app/licensing infrastructure.
- Use the website subagents in `.claude/agents/` and get an independent review (`website-reviewer`) before major design changes.
