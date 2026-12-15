# Website audit — baseline 2026-12-07

Scope: https://airgapmessenger.com and this repository (`main` @ `4d10997`). Read-only inspection; no active scanning, no form submissions against production.

Evidence: `docs/baseline/2026-12-07/` (screenshots at 1440/820/390 px, axe summary, Lighthouse local lab summary).

## 1. Summary

The page has a clear, honest core story (two phones, ciphertext-only transport, an explicit "does not protect against" list) — that is a genuine strength and rare among security products. The main problems are not visual polish but **broken conversion paths, unverified claims, missing legal/privacy basics and security headers**:

| #   | Finding                                                                                                                                                                                                                | Severity |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 1   | Activation form posts to `https://airgapmessenger.com/v1/activate`, which returns **404** on Netlify. The core "Activate AirGap" flow cannot work.                                                                     | Critical |
| 2   | "Google Play — Available now" badges link to `#`. There is no way to obtain the app or an access code from the site.                                                                                                   | Critical |
| 3   | No privacy policy, imprint or contact (footer links are `#`), while the page collects access codes and loads Google Fonts. EU legal exposure, and it undermines the privacy positioning.                               | High     |
| 4   | The 10 "Specific claims, not slogans" cards never become visible (injected after the IntersectionObserver is set up → stay at `opacity:0`). Section renders as an empty grey box.                                      | High     |
| 5   | Several security claims are not verifiable from here and some conflict with what the site itself shows (see claims register).                                                                                          | High     |
| 6   | No CSP, no `X-Content-Type-Options`, no `Referrer-Policy`, no `Permissions-Policy`, no frame protection. Third-party scripts without SRI.                                                                              | High     |
| 7   | Legacy pages `/airgap-messenger.html` and `/airgap-messenger-light-brand-v7.html` are public and indexable; the old one claims "the world's first offline cryptographic vault". Duplicate content + unsupported claim. | Medium   |
| 8   | No `robots.txt`, no `sitemap.xml`, no canonical, no `og:image`/`og:url`/Twitter card, no structured data.                                                                                                              | Medium   |
| 9   | 21–23 colour-contrast failures per viewport (axe, WCAG AA), heading order skip, no `<main>` landmark, one label/name mismatch.                                                                                         | Medium   |
| 10  | Mobile (<900 px) has no navigation menu at all — only the "Activate" pill.                                                                                                                                             | Medium   |
| 11  | Hosting ambiguity: `CNAME` (GitHub Pages) vs actual Netlify hosting; deploy source unknown; a stale `copilot/launch-airgap-website` branch.                                                                            | Medium   |
| 12  | Two full theme layers (dark base + "light brand v7" overrides) in one file, empty `<video src="">` placeholders, `localhost:3000` dev note in production code. Hard to maintain.                                       | Low      |

## 2. Repository, hosting and deployment

- Static HTML, inline CSS/JS, ~1,600 lines. No package manager, tests or CI before this branch.
- Live HTML = `main` (verified by length/content on 2026-12-07).
- Response headers (live): `server: Netlify`, `strict-transport-security: max-age=31536000` (no `includeSubDomains`/`preload`), `cache-control: public,max-age=0,must-revalidate`, Brotli. HTTPS works; `www` → apex.
- Missing: `content-security-policy`, `x-content-type-options`, `referrer-policy`, `permissions-policy`, `x-frame-options`/`frame-ancestors`, `cross-origin-opener-policy`.
- `/robots.txt` 404, `/sitemap.xml` 404, custom 404 page: none (Netlify default).
- Open questions for Danny: which Netlify site deploys this (Git-linked or manual drop)? Is GitHub Pages also enabled? Who controls DNS?

## 3. Visual identity and branding

- Light theme, navy text, a single blue accent (`#3974F6`), Space Grotesk + Inter + JetBrains Mono. Clean, calm, credible — but generic: blue→violet gradient headline, glassmorphism cards, particle canvas, eyebrow labels with glowing dots, pill buttons. These are exactly the patterns that read as "AI-generated SaaS landing page".
- No real product imagery: the phones are CSS mock-ups; the "How it works" stage has empty video placeholders.
- Logo: a simple "A" mark; no brand guidelines exist.

## 4. Messaging, positioning and conversion

Strengths

- Strong, ownable concept: "readable information stays offline; only encrypted data travels".
- Honest limitations, a "does not protect against" list and a fair "Why not just Signal?" section — major trust builders.
- Concrete personas (journalist, executive, lawyer, recovery seed).

Weaknesses

- The primary CTA everywhere is **"Activate AirGap"**, which only helps people who already own an access code. There is no "Get AirGap", pricing, purchase or trial path. Conversion funnel effectively ends at a dead link.
- No price, no plan information ("1 month access" appears only inside the activation card).
- Hero mixes three taglines ("Private by design. Simple by experience." / "Secure communication · Offline by design" / "Share in secret.").
- Very long page (12.5k px desktop, 18.3k px mobile) with a 10-step scroll sequence; key decision information (price, platform, how to start) is not near the top.
- Missing trust infrastructure: who builds AirGap, company details, security contact (`security.txt`), audit status, open-source status, changelog.
- Future-feature chips (passwords, medical information, identity documents…) dilute the current offer and read as speculative claims.

## 5. Claims register (must be verified against the Flutter app)

Status: **UNVERIFIED** = not checkable without the app repo; **CONFLICT** = contradicted or weakened by evidence on the site itself.

| Claim on site                                                                          | Status                         | Note                                                                                                                                                                                                                    |
| -------------------------------------------------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Private keys generated on and never leave the Vault Phone                              | UNVERIFIED                     | Core claim — needs code reference.                                                                                                                                                                                      |
| Encryption/decryption on-device before becoming an image                               | UNVERIFIED                     | Which algorithms/protocol? Not stated anywhere.                                                                                                                                                                         |
| "No central server — there is no backend that stores messages, keys, or contact lists" | CONFLICT (wording)             | A licensing backend exists and the site calls it. True claim is narrower ("no message server"); say so explicitly and describe what the licensing server stores.                                                        |
| "No account registration" / "No phone number required"                                 | UNVERIFIED                     | Is the access-code purchase tied to an email/payment identity? Disclose.                                                                                                                                                |
| Local history "encrypted at rest"                                                      | UNVERIFIED                     | Key storage? Keystore/StrongBox?                                                                                                                                                                                        |
| "Panic wipe" erases archive immediately                                                | UNVERIFIED                     |                                                                                                                                                                                                                         |
| "Burn messages" self-destruct after one read                                           | UNVERIFIED                     | Also: recipient can screenshot — state the limit.                                                                                                                                                                       |
| Reusing an old envelope does not produce a new message (replay)                        | UNVERIFIED                     | Needs replay-protection detail.                                                                                                                                                                                         |
| Identity verification in person                                                        | UNVERIFIED                     | How (QR, safety number)?                                                                                                                                                                                                |
| "The readable code is not stored by the licensing database"                            | UNVERIFIED                     | Belongs to the backend; needs verification there.                                                                                                                                                                       |
| "Available now — Google Play" / "Coming soon — iPhone"                                 | REMOVED on branch (2026-12-15) | Release gates are NO-GO. Replaced by "In development · not yet available in app stores"; dead "Get AirGap" button and "available now" chip removed; legacy HTML copies deleted. Not live until Danny approves a deploy. |
| "Is the app audited? … Check the Security Model page"                                  | CONFLICT                       | No Security Model page exists.                                                                                                                                                                                          |
| "World's first offline cryptographic vault" (legacy page)                              | UNSUPPORTED                    | Remove the page.                                                                                                                                                                                                        |
| Vault Phone "never needs a SIM card or network"                                        | UNVERIFIED                     | Does activation/update require connectivity? (Activation is via QR — plausible.)                                                                                                                                        |

### 5a. Claims on the new AIR/GAP site (`web/`, from the preview)

The preview's copy was kept as written. Claims with a source were annotated in the preview itself
(`web/src/components/anatomy/layers.ts`); the source references point to the app documentation and must
still be checked against the app before launch. None of these claims was added by the reconstruction;
all come from the preview copy. **Launch is blocked until every TO VERIFY row is verified or the sentence is removed.**

| Claim (page)                                                                                | Source given in preview       | Status     |
| ------------------------------------------------------------------------------------------- | ----------------------------- | ---------- |
| App Lock: PIN of 6+ digits or biometrics, on every screen, works without screen lock (Sec.) | inhoud §2.6, AG-0015, AG-0016 | TO VERIFY  |
| Messages and keys in Keystore-bound secure storage; no Android/cloud backup (Security)      | inhoud §2.5, claim C12        | TO VERIFY  |
| ChaCha20-Poly1305, HKDF-SHA256; changed image rejected, old one recognised (Security)       | inhoud §2.2, §2.4, AG-0003    | TO VERIFY  |
| Forward secrecy "not yet, in development" (Security)                                        | inhoud §2.2                   | TO VERIFY  |
| Release build asks for no network access; device test still open (Security)                 | inhoud §2.1, NET1–NET4        | TO VERIFY  |
| Panic wipe erases messages, contacts, keys; quick-settings tile; not forensic (Security)    | inhoud §2.7, AG-0014, AG-0040 | TO VERIFY  |
| "The Vault Phone works without internet and asks for no network access" (Home)              | — (same as network isolation) | TO VERIFY  |
| "Cryptographic core tested and reviewed in-house; no independent audit yet" (Home)          | —                             | TO VERIFY  |
| Pairing in person with a ten-digit code; three QR scans (Home)                              | —                             | TO VERIFY  |
| iPhone "not yet … planned" (Home FAQ)                                                       | —                             | TO VERIFY  |
| Access: prepaid, four durations, no account, no auto-renewal; prices not set (Pricing)      | —                             | TO VERIFY  |
| Activation request `AGLC1:` / response `AGLR1:` formats (Activate)                          | matches old site's licensing  | TO VERIFY  |
| "AIR/GAP Duo" shown as a future concept, not for sale (Home, Pricing)                       | —                             | OK (label) |

## 6. Performance (lab only)

Local lab (Lighthouse 13.6, headless Chrome) with third-party CDNs blocked — **optimistic**, see `docs/baseline/2026-12-07/lighthouse-local-lab.json`:

|         | Perf | A11y | Best practices | SEO | LCP   | TBT  | CLS   |
| ------- | ---- | ---- | -------------- | --- | ----- | ---- | ----- |
| Mobile  | 98   | 93   | 96             | 100 | 1.8 s | 0 ms | 0     |
| Desktop | 100  | 91   | 96             | 100 | 0.5 s | 0 ms | 0.007 |

Not yet measured: production with the real CDNs (render-blocking GSAP in `<head>` + Google Fonts CSS will add latency), and **field data** (CrUX) — the origin likely has too little traffic for CrUX. PageSpeed Insights' keyless quota was exhausted; a free Google API key or Lighthouse CI on a Netlify deploy preview will close this gap.

Live navigation timing (desktop, warm-ish): TTFB ≈ 160 ms, DOMContentLoaded ≈ 200 ms, 24 KB Brotli HTML.

Optimisation opportunities: self-host and subset fonts (WOFF2, `font-display: swap`, 1–2 families), `defer` GSAP or replace with CSS/IntersectionObserver (the page already has a non-GSAP fallback), drop the particle canvas on mobile and for `prefers-reduced-motion`, remove dead dark-theme CSS, minify, long-cache static assets.

## 7. Accessibility

- axe (WCAG 2.2 AA): `color-contrast` serious on 21–23 nodes per viewport after reveal. Accent `#3974F6` on white = 4.19:1 (needs 4.5:1 at small sizes); inactive step numbers and `.note` text ≈ 1.3:1.
- Lighthouse adds: heading order skip, no `<main>` landmark, `label-content-name-mismatch` on the Google Play badge.
- No mobile menu; FAQ accordion has correct `aria-expanded`; `prefers-reduced-motion` handled in CSS.
- Content hidden at `opacity:0` until JavaScript reveals it — if JS fails, much of the page is invisible.

## 8. Technical SEO

- Good: `lang="en"`, one `h1`, descriptive title and description, fast HTML.
- Missing: canonical, `robots.txt`, `sitemap.xml`, `og:image`, `og:url`, `og:type`, Twitter card, favicon set, `SoftwareApplication`/`Organization` JSON-LD, any secondary pages (security model, pricing, FAQ, privacy).
- FAQ and principles text is injected by JavaScript (indexable by Google, but not by every crawler/AI agent).
- Duplicate legacy pages are indexable.

## 9. Privacy and website security

- Third-party requests on every visit: Google Fonts (IP disclosure to Google), cdnjs (Cloudflare). No analytics or cookies observed — good.
- No SRI on CDN scripts; a compromised CDN path could alter the activation flow that handles access codes.
- No CSP / security headers (see §2). `HSTS` without `includeSubDomains`.
- Activation form: client-side validation only; server endpoint missing. Once restored, it needs rate limiting (already referenced as `RATE_LIMIT_EXCEEDED`), strict CORS, no logging of codes, and a privacy notice.
- No `/.well-known/security.txt`.
- Dev tooling dependencies (this branch): `npm audit` reports 5 moderate advisories in transitive dev-only packages (glob/minimatch via linkinator/lhci); nothing ships to visitors.

## 10. Maintainability

- One 99 KB file with two layered themes, inline data arrays, and placeholder code (`SEEDANCE_VIDEO_SRC`, empty `<video>` sources, `localhost:3000` comment). Three HTML files where one is a byte-identical copy.
- No tests or CI before this branch. Commit history is GitHub web uploads.

A framework migration is **not** required. The lowest-risk path is: keep static HTML, split CSS/JS into files, add a tiny optional build step (minify + hash) only if needed, and add pages as plain HTML.
