# Contract: design tokens

`src/styles/tokens.css` owns every value below. Other stylesheets read the token and never repeat the literal value. The source is the guide's note 7A, 7B or 1A.

## Colours

| Token | Value | Guide name | Used for |
|---|---|---|---|
| `--d18-paper` | `#f8f5ed` | Papír | page background, framed panels, footer text |
| `--d18-paper-alt` | `#f0ebdf` | Kiemelés | theme panel, era band, source-criticism body, music card |
| `--d18-paper-deep` | retuned if needed | – | full-timeline cell, active subnav row |
| `--d18-rule` | `#cfc4b2` | Elválasztó | dividers, panel borders, slider track |
| `--d18-ink` | `#30271f` | Címszöveg | headings, body, footer background, viewer background |
| `--d18-accent` | `#904525` | Dátum | dates, kickers, counts, current-item underline and left border, focus ring, direct-arrival frame |
| `--d18-walnut` | `#64422f` | Fő gomb | primary button, „utca 18.” italic |
| `--d18-walnut-dark` | `#4e3324` | – | primary button hover and active |
| `--d18-muted` | `#675d53` (unchanged) | – | secondary text, credits |

Every pairing in use MUST be AA. The checked pairs are listed in [research R4](../research.md#r4-palette-guide-values-under-the-existing-token-names).

## Type

| Token | Value |
|---|---|
| `--font-display` | `'Cormorant Garamond'`, then the existing serif fallbacks; weight 400, roman and italic |
| `--font-text` | `'Carlito'`, `'Calibri'`, then the existing sans fallbacks; weights 400 and 700 |
| `--step-hero` | 66 px at 390 px → 107 px at 1150 px (`clamp()`) |
| `--step-section` | 32 px → 40 px |
| body | 17 px / 24 px below 940 px; 19 px / 28 px from 940 px |
| kicker | text font, 700, about 13 px, uppercase, letter spacing about 0.12 em, `--d18-accent` |

After this feature no CSS may ask for weight 500 or 600. Bold text is 700.

## Interaction

| Token | Value |
|---|---|
| `--focus-ring` | `2px solid var(--d18-accent)` with `outline-offset: 4px` |
| `--target-min` | `44px` |
| `--content-width` | `1150px` (guide 1A), replacing `--reading-width` for page frames; the reading column inside articles stays as it is |
| `--icon-theme` | `37px` desktop, `34px` phone |
| `--icon-control` | `24px` |

Under `prefers-reduced-motion: reduce`, transitions and smooth scrolling are off.
