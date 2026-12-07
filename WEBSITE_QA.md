# Website QA

## Automated checks

| Check                                                                                                                                                        | Command                                           | CI job                               | Blocking?             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- | ------------------------------------ | --------------------- |
| Smoke: status, console errors, failed requests, anchors, placeholder links, overflow, FAQ, activation validation (endpoint mocked), scroll-reveal visibility | `npm run test:smoke`                              | `browser-tests (smoke)`              | yes                   |
| Accessibility (axe, WCAG 2.2 AA, serious + critical)                                                                                                         | `npm run test:a11y`                               | `browser-tests (a11y)`               | yes                   |
| Visual regression                                                                                                                                            | `npm run test:visual`                             | `visual` (only when baselines exist) | yes                   |
| Lighthouse budgets (≥ 95 all categories, LCP ≤ 2.5 s, CLS ≤ 0.1, TBT ≤ 200 ms)                                                                               | `npm run lhci`                                    | `lighthouse`                         | a11y error, rest warn |
| Broken links                                                                                                                                                 | `npm run serve` + `npm run links`                 | `links`                              | yes                   |
| HTML validation                                                                                                                                              | `npm run validate:html`                           | `lint`                               | no (until fixed)      |
| Formatting                                                                                                                                                   | `npm run format:check`                            | `lint`                               | yes                   |
| Dependency audit                                                                                                                                             | `npm audit --audit-level=high`, dependency-review | `dependencies`                       | yes                   |

Viewports: desktop 1440×900, tablet 820×1180, mobile Pixel 7. Cross-browser (Firefox, WebKit/iPhone 15) with `CROSS_BROWSER=1` (on in CI).

**Expected state on the current site:** smoke "placeholder links" and "scroll-reveal" fail, a11y fails on colour contrast. These are real defects from the audit, not test bugs; they turn green as Phase 1 lands.

## Visual baselines — review rule

1. Baselines are generated on Linux (CI image) so pixels match: run the `visual` suite with `--update-snapshots` locally in the Playwright Docker image or download the CI artifact.
2. A human reviews every new/changed screenshot in the HTML report.
3. Only then commit `tests/visual.spec.ts-snapshots/`. CI never updates snapshots (`--update-snapshots=none`).

## Against previews and production

- `BASE_URL=<preview-url> npx playwright test tests/smoke.spec.ts` — read-only; the activation test skips itself on non-local URLs.
- `npm run test:live` — smoke on production (desktop only). Never submits forms.
- No active security scanning against production. ZAP baseline (passive) only against a deploy preview after approval.

## Manual checklist before a release

- [ ] Every security claim still maps to a verified app behaviour (claims register in `WEBSITE_AUDIT.md`).
- [ ] Store links, purchase and activation flows tested end-to-end on a preview with a test code.
- [ ] Keyboard-only walkthrough; screen reader spot check (NVDA/VoiceOver) on hero, nav, FAQ, form.
- [ ] `prefers-reduced-motion` and 200 % zoom.
- [ ] Security headers verified on the preview (securityheaders.com or `curl -I`).
- [ ] Baseline screenshots captured before and after (`node tools/baseline.mjs`).
- [ ] Danny's explicit approval for production.
