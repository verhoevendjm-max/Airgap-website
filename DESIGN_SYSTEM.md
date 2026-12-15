# Design system

Status: **documents the current site (as-is) and a proposed direction.** The proposed direction is not implemented and needs Danny's approval.

## 1. Current tokens (as-is, from `index.html`)

The file contains a dark base theme and a "light brand v7" override layer; only the light values are visible in production.

| Token                          | Light (live)                                                                    | Dark (dead code) |
| ------------------------------ | ------------------------------------------------------------------------------- | ---------------- |
| `--bg`                         | `#FFFFFF`                                                                       | `#050505`        |
| `--surface` / `--surface-blue` | `#F7F8FC` / `#F3F7FF`                                                           | —                |
| `--panel-border` / `--divider` | `#E5E9F0` / `#E9EDF3`                                                           | rgba white       |
| `--text-hi` / `--navy`         | `#111827`                                                                       | `#f5f6f8`        |
| `--text-mid`                   | `#475467`                                                                       | `#b9bcc4`        |
| `--text-lo`                    | `#667085`                                                                       | `#8a8f98`        |
| `--accent`                     | `#2F64E0` (5.22:1 on white; was `#3974F6`, changed 2026-12-15 to match the app) | `#4F8CFF`        |
| `--bad`                        | `#B04A48`                                                                       | `#ff8a65`        |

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

## 3. Proposed direction: align with the app (for approval)

Source of truth: the app style guide of the new ergonomic UX version (14-12-2026), project file `ux-ontwerp/stijlgids/STIJLGIDS.md`, values from `lib/theme/app_theme.dart`. The website should look like the same product. This replaces the earlier paper/ink "instrument" sketch.

Character: calm, dark, technical, one accent colour, few elements, no decoration, almost no shadow. Depth comes from card colour and a thin border. Dark is the default; a light variant exists.

### Colour tokens

| Token                                      | Dark (default)            | Light                 |
| ------------------------------------------ | ------------------------- | --------------------- |
| `--color-bg`                               | `#0A0F14`                 | `#F6F7F9`             |
| `--color-card`                             | `#121A22`                 | `#FFFFFF`             |
| `--color-surface` / `--color-surface-2`    | `#182027` / `#1F2832`     | `#EFF1F4` / `#E6E9ED` |
| `--color-text`                             | `#FFFFFF`                 | `#0A0F14`             |
| `--color-muted`                            | `#AAB3BC`                 | `#5B6470`             |
| `--color-border`                           | `rgb(255 255 255 / 8%)`   | `rgb(0 0 0 / 8%)`     |
| `--color-primary` (fill)                   | `#00A99D`                 | `#00A99D`             |
| `--color-primary-text` (teal as text/icon) | `#00A99D`                 | `#006E65`             |
| `--color-on-primary`                       | `#06121A`                 | `#06121A`             |
| `--color-warning`                          | `#F39C12`                 | text `#8F5400`        |
| `--color-danger`                           | `#FF4D4F`                 | text `#B71C1C`        |
| `--color-success`                          | `#2ECC71`                 | text `#17703A`        |
| `--color-vault`                            | `#5C7CFA`, text `#A5B8FF` | text `#3446B0`        |
| `--color-courier`                          | `#F39C12`                 | text `#8F5400`        |

Rules:

- Teal means "safe" or "primary action" only. On the website: the main CTA ("Download"/"Start") and nothing AirGap does not itself verify.
- On light backgrounds use the dark text variants (≥ 4.5:1).
- No shield or lock imagery next to the Vault/Courier explanation; describe them as labels the user chooses.

### Typography

Inter (self-hosted WOFF2, subset), fallback `Roboto, system-ui, sans-serif`. Tabular numerals for codes.

| Use                    | Size / weight                                                                       |
| ---------------------- | ----------------------------------------------------------------------------------- |
| Brand / hero title     | 40–44 px app; website hero may scale up with `clamp()`, 800, letter-spacing −0.5 px |
| Section / screen title | 21–24 px, 700                                                                       |
| Section label          | 12–13 px, uppercase, 700, letter-spacing 1.6 px, muted                              |
| Body                   | 14–16 px (website body 16–18 px), line-height 1.4–1.6                               |
| Code display           | 38 px, 700, letter-spacing 6 px, tabular                                            |

### Shape, space, touch

- Radius: buttons and chips fully round; cards 30 px; inputs 34 px; small blocks 16–18 px.
- Space: 20 px page edge (mobile), 14–16 px between cards, 16–28 px card padding; website sections on an 8 px scale.
- Touch targets ≥ 48 px; primary buttons 56 px high pills.
- Icons: Material Symbols Outlined, 20–24 px, single colour matching adjacent text.
- Shadows: none or barely visible.

### Components (website versions)

- **Primary button:** 56 px pill, teal fill, `#06121A` text, icon + label.
- **Secondary button:** pill, card colour, thin border.
- **Card:** card colour, 8 % border, 30 px radius.
- **Mode band:** full-width 36 px band, uppercase 12 px/800 — usable as the offline/online divider in the envelope diagram.
- **Code group / QR capacity bar:** reuse as authentic UI motifs in illustrations.

### Imagery

- App screenshots from project files `ux-ontwerp/bouw/schermen/` (light and dark, fictitious data). Label them **"new version"**, not as the current release; they are rendered from app code, not captured on a real device.
- One envelope diagram drawn in SVG from these tokens. No stock photos, no AI illustrations.

### Voice

Short, calm, honest. Only say what AirGap can prove ("Saved", "QR shown", never "delivered"/"read"). Imperative instructions. No absolute claims ("unbreakable", "100% secure"), no artificial urgency. Warnings in one sentence with the consequence.

### Motion

One meaningful sequence (message → QR → across the gap → back), CSS + IntersectionObserver, ≤ 300 ms micro-interactions, disabled under `prefers-reduced-motion`. No GSAP.

## 4. Token structure (to implement after approval)

```css
:root {
  /* color */ see §3 (dark default, light via prefers-color-scheme or [data-theme]);
  /* type  */ --font-display; --font-body; --font-mono; --step--1 … --step-5 (fluid clamp scale);
  /* space */ --space-1 (4px) … --space-10;
  /* shape */ --radius-s (16px); --radius-card (30px); --radius-input (34px); --radius-pill (999px);
  /* motion*/ --ease-out; --dur-fast (150ms); --dur-base (250ms);
}
```

Components to define: header/nav (with mobile menu), button (primary/secondary/text), store badge (official badge assets only), card, claim item (claim + "how we know" link), diagram block, FAQ item, footer, form field + error state.
