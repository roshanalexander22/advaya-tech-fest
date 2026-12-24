# Advaya · GEC Idukki — Design System (`design.md`)

> Extracted from Advaya key art · WCAG AA contrast-verified roles · Light & Dark mode tokens.

---

## 1. Visual Direction

Advaya’s visual language draws from **editorial print posters and warm archival paper** paired with **high-contrast oxblood and signal-red accents**:

- **Ground & Paper:** Warm parchment (`#F8DFC2`) and off-white paper (`#FEF9F0`) in light mode; warm charcoal-ink (`#14130F`) in dark mode—never sterile pure `#FFFFFF` or cold `#000000`.
- **Signature Accent:** Deep **Oxblood (`#6D0302`)** anchors display typography and spotlight containers, while **Signal Red (`#C8231A`)** drives focal callouts and active states.
- **Ink & Structure:** **Warm Ink (`#1A1914`)** for crisp silhouettes, body copy, and hairline rules.

---

## 2. Core Poster Swatches

| Role | Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Primary** | Oxblood | `#6D0302` | Display type, spotlight ground, primary containers |
| **Accent** | Signal Red | `#C8231A` | Focal callouts, badges, active states, highlights |
| **Ground** | Parchment | `#F8DFC2` | Poster paper, light beams, warm editorial backgrounds |
| **Surface** | Warm Cream | `#F1D6B9` | Halftone mid-tones, feature cards, tinted panels |
| **Ink** | Warm Ink | `#1A1914` | Silhouettes, body copy, primary borders |

---

## 3. Tonal Spreads (`10 – 95`)

### Primary (Oxblood / Crimson Scale)

| Tone | `10` | `20` | `30` | `40` | `50` | `60` | `70` | `80` | `90` | `95` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hex** | `#410000` | `#690001` | `#8A1C12` | `#AB3427` | `#CD4C3C` | `#EE6553` | `#FF8A79` | `#FFB4A8` | `#FFDAD5` | `#FFEDEA` |

### Tertiary (Warm Parchment / Ochre Scale)

| Tone | `10` | `20` | `30` | `40` | `50` | `60` | `70` | `80` | `90` | `95` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hex** | `#2A1800` | `#432C0A` | `#5C421F` | `#765934` | `#91714A` | `#AD8B61` | `#C9A57A` | `#E6C093` | `#FFDDB6` | `#FFEEDD` |

### Neutral (Warm Ink / Paper Scale)

| Tone | `10` | `20` | `30` | `40` | `50` | `60` | `70` | `80` | `90` | `95` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hex** | `#1D1C17` | `#32302B` | `#484741` | `#605E58` | `#797770` | `#939089` | `#AEABA3` | `#CAC6BE` | `#E6E2D9` | `#F5F0E7` |

---

## 4. Semantic UI Pairs (WCAG AA)

### Light Mode — Surface `#FEF9F0`

| Token | Background | On-Color (Text/Icon) | Role |
| :--- | :--- | :--- | :--- |
| **Surface** | `#FEF9F0` | `#1A1914` | Main page canvas |
| **Surface Container** | `#F2EDE5` | `#1D1C17` | Cards, panels, quiet callouts |
| **Primary** | `#460000` | `#FFFFFF` | High-emphasis buttons, primary actions |
| **Primary Container** | `#6D0302` | `#FC6F5C` | Spotlight banners, featured badges |
| **Secondary** | `#B7140F` | `#FFFFFF` | Secondary CTAs, active tags, focal links |

### Dark Mode — Surface `#14130F`

| Token | Background | On-Color (Text/Icon) | Role |
| :--- | :--- | :--- | :--- |
| **Surface** | `#14130F` | `#E6E2D9` | Main dark canvas |
| **Surface Container** | `#21201A` | `#E6E2D9` | Elevated cards, modals, panels |
| **Primary** | `#FFB4A8` | `#690001` | High-emphasis buttons, primary actions |
| **Primary Container** | `#6D0302` | `#FC6F5C` | Spotlight banners, featured badges |
| **Secondary** | `#FFB4A9` | `#690001` | Secondary CTAs, active chips |

---

## 5. CSS Design Tokens

```css
:root {
  /* Core Poster Swatches */
  --color-oxblood: #6d0302;
  --color-signal-red: #c8231a;
  --color-parchment: #f8dfc2;
  --color-warm-cream: #f1d6b9;
  --color-warm-ink: #1a1914;

  /* Tonal Spreads — Primary */
  --primary-10: #410000;
  --primary-20: #690001;
  --primary-30: #8a1c12;
  --primary-40: #ab3427;
  --primary-50: #cd4c3c;
  --primary-60: #ee6553;
  --primary-70: #ff8a79;
  --primary-80: #ffb4a8;
  --primary-90: #ffdad5;
  --primary-95: #ffedea;

  /* Tonal Spreads — Tertiary */
  --tertiary-10: #2a1800;
  --tertiary-20: #432c0a;
  --tertiary-30: #5c421f;
  --tertiary-40: #765934;
  --tertiary-50: #91714a;
  --tertiary-60: #ad8b61;
  --tertiary-70: #c9a57a;
  --tertiary-80: #e6c093;
  --tertiary-90: #ffddb6;
  --tertiary-95: #ffeedd;

  /* Tonal Spreads — Neutral */
  --neutral-10: #1d1c17;
  --neutral-20: #32302b;
  --neutral-30: #484741;
  --neutral-40: #605e58;
  --neutral-50: #797770;
  --neutral-60: #939089;
  --neutral-70: #aeaba3;
  --neutral-80: #cac6be;
  --neutral-90: #e6e2d9;
  --neutral-95: #f5f0e7;

  /* Semantic UI Tokens (Light Mode Default) */
  --surface: #fef9f0;
  --on-surface: #1a1914;
  --surface-container: #f2ede5;
  --on-surface-container: #1d1c17;
  --primary: #460000;
  --on-primary: #ffffff;
  --primary-container: #6d0302;
  --on-primary-container: #fc6f5c;
  --secondary: #b7140f;
  --on-secondary: #ffffff;
  --outline: rgba(29, 28, 23, 0.16);
  --outline-strong: #1a1914;
}

[data-theme="dark"] {
  --surface: #14130f;
  --on-surface: #e6e2d9;
  --surface-container: #21201a;
  --on-surface-container: #e6e2d9;
  --primary: #ffb4a8;
  --on-primary: #690001;
  --primary-container: #6d0302;
  --on-primary-container: #fc6f5c;
  --secondary: #ffb4a9;
  --on-secondary: #690001;
  --outline: rgba(230, 226, 217, 0.16);
  --outline-strong: #e6e2d9;
}
```

---

## 6. Typography & Editorial Rhythm

- **Display Headlines:** Condensed uppercase sans or bold poster display (e.g., `Oswald`, `Bebas Neue`, or `Anton` for poster titles; `Cormorant Garamond` for refined editorial reveals). Tight line-height (`0.95–1.05`), crisp tracking (`0.02em–0.04em`).
- **Eyebrows & Section Labels:** Uppercase, bold/medium weight, tracked out (`0.14em–0.24em`), colored in Oxblood (`#6D0302`) on light surfaces or Primary 80 (`#FFB4A8`) on dark surfaces.
- **Body & Metadata:** Clean geometric sans (`Inter`) for body copy; monospace (`JetBrains Mono` / `IBM Plex Mono`) for hex codes, timestamps, schedules, and technical tags.
- **Dividers:** Use crisp `1px–2px` horizontal rules in `--outline-strong` under major display headers, and subtle `1px` `--outline` borders on cards.

---

## 7. Surface, Radius & Component Guidelines

- **Cards & Swatches:** `10px–12px` radius for rounded UI cards and pill containers (`4px–6px` for compact micro-tags), `1px solid var(--outline)` border, minimal or zero drop shadow in light mode to preserve the flat print-poster aesthetic.
- **Pill Badges:** Small uppercase labels over tinted media or color fields (e.g., semi-transparent warm ink or oxblood pill with high-contrast label text).
- **Accessibility:**
  - Maintain ≥ **4.5:1** contrast for body copy and ≥ **3:1** for large display headings.
  - Pair `#6D0302` / `#460000` / `#B7140F` with `#FFFFFF` or `#FC6F5C` (large/bold accents only).
  - Never place Signal Red (`#C8231A`) directly on Parchment (`#F8DFC2`) for small body copy—use Secondary (`#B7140F`) or Primary (`#460000`) instead.
  - Always respect `@media (prefers-reduced-motion: reduce)` on transitions and loaders.

---

## 8. Brand Mark & Animated Loader

The Advaya isometric folded-ribbon `"a"` mark is implemented as a reusable Web Component:

- **Files:** `logo-loader/logo-loader.css`, `logo-loader/logo-loader.js`
- **Usage:**
  ```html
  <advaya-logo-loader plays="2"></advaya-logo-loader>
  ```
- Plays the staggered SVG stroke-draw animation twice (`plays="2"`), then smoothly fades out to reveal the page.
