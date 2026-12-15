# Website context

Single source of truth for anyone (human or agent) working on the AirGap public website.

## What this repository is

- The public marketing site for **AirGap Messenger**, served at **https://airgapmessenger.com** (`www.` redirects to the apex).
- **New site (from 2026-12-15): `web/`**, the red AIR/GAP design as Next.js static-export source (see `web/README.md`). Not live yet.
- **Live site (until launch):** a static, hand-written single page: `index.html` (~99 KB, inline CSS + JS, no build step, no framework).
- Two legacy copies are also committed and **publicly reachable**: `airgap-messenger.html` (older dark version) and `airgap-messenger-light-brand-v7.html` (byte-identical to `index.html`).
- `CNAME` points GitHub Pages at `www.airgapmessenger.com`, but production is actually served by **Netlify** (response headers `server: Netlify`, `cache-status: "Netlify Edge"`). Which Netlify site/branch deploys it, and whether it is linked to this repo, is **not yet confirmed** (no Netlify access from here).
- Live `index.html` was verified identical to `main` on 2026-12-07.

## Runtime dependencies of the new site (`web/`)

None from third parties at runtime: Inter is self-hosted, GSAP 3.15.1, three.js r187 and jsQR 1.4.0 are bundled
(versions pinned in `web/package.json`). No analytics, no CDNs, no external requests.

## Runtime dependencies of the old live site (third party, loaded on every visit)

| Resource                                            | Purpose                 | Notes                                               |
| --------------------------------------------------- | ----------------------- | --------------------------------------------------- |
| cdnjs `gsap@3.12.5` + `ScrollTrigger`               | scroll animations       | render-blocking in `<head>`, no SRI                 |
| cdnjs `qrcodejs@1.0.0`                              | activation QR rendering | unmaintained (2012-era), no SRI                     |
| Google Fonts (Space Grotesk, Inter, JetBrains Mono) | typography              | sends visitor IP to Google; GDPR exposure in the EU |

## Product facts the site depends on (all UNVERIFIED until checked against the app)

The Flutter app repository was not available to this audit. Every claim below must be verified against the real app before the site keeps or expands it. See `WEBSITE_AUDIT.md` → "Claims register".

- Two-device model: offline **Vault Phone** (keys, encrypt/decrypt) and online **Courier Phone** (photographs and forwards encrypted QR).
- Text messages only in the current release.
- Licensing: one-time **access code** → website `/v1/activate` → signed `AGLR1:` response QR scanned by the Vault Phone (`AGLC1:` challenge). A separate licensing backend exists.
- Android "available now" on Google Play; iPhone "coming soon".

## Boundaries

- The website must stay isolated from the app, the licensing backend's secrets, signing keys and any cryptographic material. No secrets in this repo, ever.
- No production deploys or DNS/hosting changes without Danny's explicit approval.
- Active security scans (e.g. OWASP ZAP active mode) only against explicitly authorized environments.
- Security claims must match verified app behaviour; when unsure, mark as unverified rather than invent.

## Working here

```bash
npm ci && npm ci --prefix web
npm run build                 # static export into web/out/
npm run serve                 # http://127.0.0.1:4173 (serves web/out with the _headers policy)
npx playwright install        # once (CI does this automatically)
npm test                      # every page × 3 viewports, navigation, interactions, axe
npm run lhci                  # Lighthouse CI against the local server
node tools/baseline.mjs <url> docs/baseline/<date>   # screenshots + axe summary
```

Set `PW_CHROME_PATH=/path/to/chrome` if Playwright browsers cannot be downloaded.

## Related documents

`WEBSITE_AUDIT.md` · `DESIGN_SYSTEM.md` · `SEO_STRATEGY.md` · `WEBSITE_ROADMAP.md` · `WEBSITE_QA.md`
