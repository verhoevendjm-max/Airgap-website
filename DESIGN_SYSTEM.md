# Design system

Status: **documents the current site (as-is) and a proposed direction.** The proposed direction is not implemented and needs Danny's approval.

## 1. Current tokens (as-is, from `index.html`)

The file contains a dark base theme and a "light brand v7" override layer; only the light values are visible in production.

| Token                          | Light (live)                                          | Dark (dead code) |
| ------------------------------ | ----------------------------------------------------- | ---------------- |
| `--bg`                         | `#FFFFFF`                                             | `#050505`        |
| `--surface` / `--surface-blue` | `#F7F8FC` / `#F3F7FF`                                 | —                |
| `--panel-border` / `--divider` | `#E5E9F0` / `#E9EDF3`                                 | rgba white       |
| `--text-hi` / `--navy`         | `#111827`                                             | `#f5f6f8`        |
| `--text-mid`                   | `#475467`                                             | `#b9bcc4`        |
| `--text-lo`                    | `#667085`                                             | `#8a8f98`        |
| `--accent`                     | `#3974F6` (4.19:1 on white — fails AA for small text) | `#4F8CFF`        |
| `--bad`                        | `#C85B59`                                             | `#ff8a65`        |

Type: Space Grotesk (display), Inter (body), JetBrains Mono (labels). Hero `h1` `clamp(36px, 5.2vw, 72px)`, section `h2` `clamp(30px, 3.6vw, 46px)`. Radii 20 px cards, 100 px pills. No spacing scale; values are ad hoc.

## 2. Design principles (from the reference study)

What the reference sites do well, translated into principles — without copying their branding, assets or copy:

| Reference | Useful principle                                                                                | Apply to AirGap as                                                                   |
| --------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Signal    | One product, one CTA, plain-language promises; mission/independence as trust                    | One primary action ("Get AirGap"), plain-language claims, who-builds-it section      |
| Proton    | Trust strip directly under the hero (audits, jurisdiction, open source); pricing one click away | Short, _verifiable_ trust row: what's open, audit status, where the company is based |
| Linear    | Real product UI as the hero visual; restrained typography; dense but calm                       | Real Vault/Courier screenshots instead of CSS mock-ups                               |
| Tailscale | Explain a technical model with one clear diagram and outcome-first copy; docs everywhere        | One canonical "envelope" diagram reused across site, a proper Security Model page    |

Anti-patterns to remove: gradient-filled headlines, glassmorphism, glowing eyebrow dots, particle backgrounds, 10-step scroll theatre, speculative future-feature chips.

## 3. Proposed direction: "Instrument, not ad" (for approval)

Concept: AirGap is a physical, deliberate ritual — two devices, a sealed envelope, a camera. The site should feel like a precise instrument manual / field kit, not a SaaS ad.

- **Colour:** near-white paper (`#FAFAF7`), ink (`#0E1116`), one signal colour used sparingly for "encrypted" state (deep teal or signal orange — to test), a neutral "offline" grey. All text pairs ≥ 4.5:1, large text ≥ 3:1.
- **Typography:** one characterful grotesk or a serif for display + one workhorse sans; mono only for ciphertext/QR motifs. Self-hosted WOFF2, subset, max 2 families.
- **Signature visual:** the QR "envelope" as the brand device — a real encrypted QR, an air-gap line separating offline from online in diagrams. Purposeful, not decorative.
- **Imagery:** real app screenshots and real-device photography of the two-phone ritual.
- **Motion:** one meaningful animation (message → envelope → across the gap → back), CSS/IntersectionObserver, ≤ 300 ms micro-interactions, fully disabled under `prefers-reduced-motion`. No GSAP needed.
- **Layout:** 12-col grid, 8 px spacing scale, max 72ch text, section rhythm with clear hierarchy.
- **Voice:** precise, calm, specific. Every claim links to the Security Model.

## 4. Token structure (to implement after approval)

```css
:root {
  /* color */ --color-paper; --color-ink; --color-ink-2; --color-muted; --color-line; --color-signal; --color-offline; --color-danger;
  /* type  */ --font-display; --font-body; --font-mono; --step--1 … --step-5 (fluid clamp scale);
  /* space */ --space-1 (4px) … --space-10;
  /* shape */ --radius-s; --radius-m; --shadow-1;
  /* motion*/ --ease-out; --dur-fast (150ms); --dur-base (250ms);
}
```

Components to define: header/nav (with mobile menu), button (primary/secondary/text), store badge (official badge assets only), card, claim item (claim + "how we know" link), diagram block, FAQ item, footer, form field + error state.
