# SEO strategy

Principle: few, excellent pages that answer real search intent with **verified** facts. No mass-produced content.

## 1. Technical foundation (do first)

- `robots.txt` (allow all, link sitemap), `sitemap.xml`, canonical on every page, `og:image` (1200×630), `og:url`, `og:type`, Twitter card, favicon set + `site.webmanifest`.
- JSON-LD: `Organization` (once company details are public) and `SoftwareApplication` (operatingSystem Android, applicationCategory SecurityApplication / CommunicationApplication, offers only when pricing is public). `FAQPage` markup is no longer shown as rich results for most sites — use it only if it stays accurate.
- Render FAQ and principles in static HTML (not injected by JS).
- Remove or `noindex` + redirect the legacy pages (`/airgap-messenger.html`, `/airgap-messenger-light-brand-v7.html`) → `/`.
- Custom 404, `/.well-known/security.txt`.
- Register in Google Search Console (free; DNS TXT verification) and Bing Webmaster Tools; submit sitemap.

## 2. Search intent → pages

Intent clusters (to validate with Search Console data once live; no paid keyword tools needed initially):

| Cluster         | Example queries                                                                                       | Page                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Product / brand | "airgap messenger", "air gap messaging app"                                                           | Home                                                                                      |
| Problem-aware   | "offline encrypted messaging", "air gapped phone messaging", "send message without internet exposure" | Home + How it works                                                                       |
| Crypto users    | "share seed phrase securely", "send recovery phrase safely"                                           | Use case: recovery phrases (only claims the app really supports)                          |
| Professionals   | "secure communication for journalists sources", "lawyer confidential messaging"                       | Use-case pages (2–3, only with verified features)                                         |
| Comparison      | "signal vs air gapped", "most secure messenger offline"                                               | "AirGap and Signal" — fair, factual                                                       |
| Evaluation      | "airgap messenger security", "is airgap audited"                                                      | Security Model (architecture, threat model, crypto primitives, audit status, limitations) |
| Transactional   | "airgap messenger price/download"                                                                     | Pricing / Get AirGap, Play Store link                                                     |

## 3. International

Start English-only (international audience). Add Dutch (`/nl/`) only when there is a Dutch audience and maintained translations; then `hreflang` en/nl + x-default. Do not machine-translate security pages without review.

## 4. Content rules

- Every security statement links to the Security Model page; no superlatives ("world's first", "unbreakable").
- One canonical diagram reused; real screenshots with descriptive alt text.
- Update cadence: changelog / release notes page as low-effort freshness signal.

## 5. Measurement

Search Console (impressions, queries, CTR), privacy-friendly analytics for conversions (see roadmap), no Google Analytics.
