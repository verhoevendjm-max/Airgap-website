# AIR/GAP website (`web/`)

The red AIR/GAP design, as clean source. Next.js 16 with `output: 'export'`: the build is a folder
of static HTML, CSS, JS and images (`web/out/`) that any static host can serve. No server code,
no runtime services, no third-party requests.

## Where it came from

The only version of this design was the compiled preview `AIR_GAP preview.zip` (a Next.js
static export, 17 pages). No source code was found in the available repositories or project files,
so on 2026-12-15 this source was reconstructed from that build: components and copy from the
server-rendered HTML and client chunks, styles from the CSS modules. Behaviour, copy, design and
animations are kept; the differences are fixes, listed under "Changes against the preview".

## Commands

```bash
npm ci                 # in web/
npm run dev            # http://localhost:3000
npm run build          # static export into web/out/
npm run typecheck

# from the repository root (tests and quality tooling)
npm ci && npm run build
npm test               # Playwright: every page × desktop/tablet/mobile, navigation, interactions, axe
npm run lhci           # Lighthouse CI
npm run validate:html
VISUAL=1 npm run test:visual   # only once a human has approved baselines
```

## Layout

```
src/app/            one folder per route; page.tsx holds only page structure
src/components/     UI; client components start with 'use client'
  how/              home "How it works": pairing player, sending timeline (GSAP), particle morph canvas
  anatomy/          Security page: layer content (layers.ts), three.js scene, pixel-text overlay
src/lib/site.ts     site map: titles, descriptions, navigation, indexing switch
src/lib/meta.ts     per-page metadata (title, description, canonical, Open Graph, robots)
src/lib/pseudoQr.ts deterministic QR-like illustrations (encode nothing)
src/styles/         globals.css (tokens, base, buttons) and one CSS module per component
public/             fonts (Inter, self-hosted), images, brand files, _headers (Netlify)
```

Page copy for placeholder pages lives in each `page.tsx`; descriptions and titles in `site.ts`.
Security-layer copy lives in `components/anatomy/layers.ts`, each layer with the source of the claim.

## Heavy parts load late

- three.js (~600 KB) and GSAP load on the Security page only after the visitor's first scroll,
  touch or key press; until then the poster image shows the same frame. With reduced motion or
  without WebGL the section renders statically.
- On the home page GSAP loads with the sending timeline; the hero demo and headline are CSS/React only.

## Indexing: development vs launch

During development every page is `noindex, nofollow`, robots.txt allows crawling (so search
engines can see the noindex) and the sitemap is empty.

Launch is one switch: build with `NEXT_PUBLIC_INDEXING=1`. Then:

- `/`, `/security/`, `/pricing/`, `/demo/` become `index, follow` and are listed in `sitemap.xml`;
- placeholder pages and `/activate/` stay `noindex, follow` until they have real content
  (add a path to `INDEXABLE` in `src/lib/site.ts` when it does);
- robots.txt announces the sitemap.

The tests check both modes (`NEXT_PUBLIC_INDEXING=1 npm test` for launch mode).

## Launch checklist (needs Danny's approval; nothing here has been done)

1. Netlify: base directory `web`, build command `npm run build`, publish directory `web/out`, Node 22.
   Set `NEXT_PUBLIC_INDEXING=1` for the **production context only**, so deploy previews and
   branch deploys stay noindex. Check a deploy preview first.
2. `_headers` (CSP, Permissions-Policy, HSTS, caching) takes effect with that publish directory.
   Check the response headers on the deploy preview.
3. Confirm the canonical host: the site uses `https://airgapmessenger.com` (www redirects to it).
4. Old URLs: the current site is a single page; add redirects in `public/_redirects` if any old
   anchors or paths are linked from elsewhere.
5. Privacy policy live before the waitlist form is switched on (the form is disabled on purpose).
6. Every claim in the claims register (`WEBSITE_AUDIT.md`) verified against the app.
7. Search Console: verify the domain, submit `sitemap.xml`.

## Changes against the preview

- Valid HTML document (the preview's root page was wrapped in a second `<html>` with a preview
  script), so title, description and robots meta are read correctly.
- No horizontal scrolling on phones: the headline's key line, the scroll rails' screen-reader
  labels and the bottom dock no longer push the page wider (was 574 px wide at 390 px).
- No layout shift (CLS 0): the headline beam moves with a transform, the poster has dimensions,
  the hero demo keeps its size while typing.
- Faster first paint: the hero demo starts from the composed message, hidden demo text is
  painted at load, three.js and GSAP load late on the Security page.
- Accessibility: tab panels on Activate are linked to their tabs, rail buttons keep their labels
  on small screens, step rails no longer overlap their labels on phones.
- Canonical URLs, Open Graph/Twitter metadata, structured data (Organization, WebSite),
  robots.txt and sitemap; noindex kept for development.
- No console errors (the preview had a syntax error and React error #412 on every page).
