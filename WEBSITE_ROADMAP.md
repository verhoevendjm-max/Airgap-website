# Website roadmap

Priorities from `WEBSITE_AUDIT.md`. Nothing here is deployed to production without Danny's explicit approval. Effort: S < ½ day, M ≈ 1–2 days, L > 2 days.

## Phase 0 — Decisions needed from Danny (blocking)

1. Where is the activation endpoint supposed to live (Netlify proxy/function → licensing backend, or a separate API host)? Today `/v1/activate` returns 404.
2. Is the app actually live on Google Play? Store URL?
3. How do people buy an access code (price, payment provider, email collected?)
4. Company/legal details for imprint and privacy policy; security contact address.
5. Netlify: which site/branch deploys this repo; can deploy previews be enabled on PRs? GitHub Pages: disable?
6. Approve or adjust the proposed design direction (`DESIGN_SYSTEM.md` §3: aligned with the app style guide of 14-12-2026).
7. Access to the Flutter app repository to verify the claims register.

## Phase 1 — Fix what is broken (no redesign) · target: 1 week

| Item                                                                                                               | Effort | Depends on            |
| ------------------------------------------------------------------------------------------------------------------ | ------ | --------------------- |
| Fix invisible "Specific claims" cards (observe injected elements / render statically)                              | S      | —                     |
| Real Google Play link or remove "available now"                                                                    | S      | Decision 2            |
| Restore activation endpoint (Netlify redirect/proxy to backend, CORS for exact origin)                             | M      | Decision 1            |
| Add purchase/"Get AirGap" path                                                                                     | M      | Decision 3            |
| Privacy policy, imprint, contact, `security.txt`                                                                   | M      | Decision 4            |
| Correct or soften CONFLICT claims (no-server wording, audit page link)                                             | S      | —                     |
| Remove legacy HTML pages (+ 301 to `/`), remove `CNAME` if Pages is unused                                         | S      | Decision 5            |
| `_headers` for Netlify: CSP, nosniff, Referrer-Policy, Permissions-Policy, frame-ancestors, HSTS includeSubDomains | S      | test on preview first |
| SRI or self-host GSAP/qrcodejs; self-host fonts                                                                    | S      | —                     |
| Contrast fixes, `<main>`, heading order, mobile nav                                                                | M      | —                     |
| robots.txt, sitemap.xml, canonical, OG image, JSON-LD                                                              | S      | —                     |

## Phase 2 — Design direction (after approval) · 2–3 weeks

- Implement tokens + components from `DESIGN_SYSTEM.md`; split CSS/JS out of `index.html`.
- New homepage structure: hero (one promise, one CTA, real screenshots) → trust row → how it works (one diagram) → who it's for → honest limits → pricing → FAQ.
- New pages: Security Model, Pricing/Get AirGap, Privacy, (later) 2–3 use cases, Changelog.
- Independent review by `website-reviewer` + Danny before merge; visual baselines updated only after review.

## Phase 3 — Measure and grow

- Privacy-friendly analytics (Plausible Cloud or self-hosted CE) — only after the privacy policy covers it.
- Search Console data → refine `SEO_STRATEGY.md`.
- Optional: Unlighthouse full-site scan when there are > 3 pages; OWASP ZAP baseline (passive) scan against a deploy preview.

## Recommended tooling and costs

| Tool                            | Decision                                                                               | Why                                                                              | Cost                                                                                               |
| ------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Playwright Test 1.65.2          | **Installed** (pinned)                                                                 | Browser tests, cross-browser, visual regression                                  | Free (Apache-2.0)                                                                                  |
| @axe-core/playwright 4.14.1     | **Installed**                                                                          | WCAG checks inside tests                                                         | Free (MPL-2.0)                                                                                     |
| Lighthouse CI 0.16.1            | **Installed**                                                                          | Perf/a11y/SEO budgets in CI                                                      | Free (Apache-2.0); filesystem storage, no LHCI server                                              |
| linkinator 8.1.0                | **Installed**                                                                          | Broken links                                                                     | Free (MIT)                                                                                         |
| html-validate, Prettier         | **Installed**                                                                          | HTML validity, formatting                                                        | Free (MIT)                                                                                         |
| Playwright MCP 0.0.86           | **Configured** in `.mcp.json`                                                          | Lets Claude Code drive a real browser locally                                    | Free (Apache-2.0)                                                                                  |
| Chrome DevTools MCP 1.15.0      | **Configured** in `.mcp.json`                                                          | Performance traces, network/console inspection                                   | Free (Apache-2.0)                                                                                  |
| Anthropic frontend-design skill | Recommended (plugin `frontend-design` from the official Anthropic plugins marketplace) | Steers away from generic AI layouts during Phase 2                               | Free                                                                                               |
| Unlighthouse 0.20               | Later                                                                                  | Only useful once the site has several pages                                      | Free (MIT)                                                                                         |
| OWASP ZAP                       | Later, passive baseline only, on previews                                              | Header/cookie checks; active scans need explicit authorization                   | Free (Apache-2.0)                                                                                  |
| Figma MCP                       | Skip for now                                                                           | No Figma source files exist; adds an account + permissions without clear benefit | Free tier / paid seats                                                                             |
| Google Search Console           | Recommended                                                                            | Indexing + query data                                                            | Free (Google account, DNS TXT)                                                                     |
| Plausible                       | Recommended for Phase 3                                                                | Cookieless, EU-hosted                                                            | Cloud from ~$9/month (10k pageviews); Community Edition self-hosted free (AGPL) but needs a server |
| Netlify deploy previews         | Recommended                                                                            | Review every PR on a unique URL                                                  | Included in the free plan (check current plan limits)                                              |
| PageSpeed Insights API          | Recommended                                                                            | Lab + CrUX field data for production                                             | Free with an API key                                                                               |
