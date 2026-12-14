# Report: A still era bar and a scale that keeps the page in place

Measured on 2026-12-15 against `dist` served on 127.0.0.1:4380, with headless Chromium. The browser scripts are in the session scratchpad: `jump.mjs`, `panel.mjs`, `eraband.mjs` and `wide-2709.mjs`.

## Header scale: page movement (SC-001)

`jump.mjs` changes the header „Lépték” slider through the steps Ház, Világ, Magyarország and Környék. It uses three methods (input event, arrow keys, label click) from scroll positions 0 and 300, at 390, 1000 and 1280 px. That makes 72 changes.

| | Largest scroll change | Example: 1280 px, from the top, „Ház” then „Világ” |
|---|---|---|
| Before (`efc5f0e`) | 4408 px | +1458 px, then +4393 px; the slider ends 5414 px above the screen |
| After | 0 px in all 72 changes | 0 px, 0 px |

The floating panel at 1280 px and the round button at 390 px still keep the event being read in place: 7 of 8 changes within 1 px, and one where the event itself was hidden by „Ház”. The status line announces each change once, for example „Ház: 82 esemény” (`panel.mjs`, FR-002, FR-009).

## Era band, era links and back links (`eraband.mjs`)

| Check | Result |
|---|---|
| SC-002: band after scrolling 1000 px at 1280 px | `position: static`, bottom at −546 px (off screen) |
| SC-003: four era links at 1280 and 390 px | All land 16 px below the site header |
| FR-008: `aria-current="location"` after each era link | The right cell every time |
| SC-004: floating panel over the band, openers or event heads at 1100/1280/1920 px | 0 overlaps in 552 samples with the panel shown |
| SC-005: „Korszakok ↑” from each of the four openers, then another era, at 1280 and 390 px | Band 16 px below the header, focus on the band, Tab reaches „1873–1913”, target era 16 px below the header |
| SC-005 without JavaScript | The back link brings the band to 16 px below the header |

The opener's top row fits on one line at 320 px. The link is 98 × 44 px. Its contrast is about 8:1 on both the light and the dark (1939–1945) opener (`screens/era-opener-320.png`, `screens/era-opener-1280.png`).

`screens/idovonal-2709-scrolled.png` repeats the owner's screenshot at 2709 px wide, scrolled 2500 px. Only the site header is at the top, with no strip under it, and the scale panel sits beside the timeline.

## Regression

- `overflow14.mjs`: 84 page and width combinations at 320–1280 px, no horizontal overflow.
- `walk-4380.mjs`: 57 of 57 passed, including old links that widen the scale for hidden events and the no-JS checks.
- `tabwalk.mjs`: no element without a focus ring, and no target under 44 px.
- Print: the band prints once, `static`.

## Test and Lighthouse results

- `pnpm test`: 188 passed. `pnpm check`: 0 errors, 0 warnings.
- Draft `test:site`: 218 passed. Release `test:site`: 234 passed, with html-validate and linkinator clean. The site tests gained 2 new tests and 1 changed one.
- Lighthouse CI on the release build had no assertion failures:

| Page | Perf | A11y | BP | SEO | LCP ms | CLS | TBT ms | KB |
|---|---|---|---|---|---|---|---|---|
| `/` | 99 | 100 | 100 | 100 | 1819 | 0 | 0 | 186 |
| `/idovonal/` | 98 | 100 | 100 | 100 | 1887 | 0 | 100 | 330 |
| `/idovonal/epites/` | 99 | 100 | 100 | 100 | 1736 | 0 | 0 | 153 |
| `/idovonal/zene/` | 99 | 100 | 100 | 100 | 1670 | 0 | 0 | 214 |
| `/epulet/` | 99 | 100 | 100 | 100 | 1811 | 0.015 | 0 | 258 |
| `/epitok/` | 99 | 100 | 100 | 100 | 1806 | 0.017 | 0 | 130 |
| `/lakok/` | 99 | 100 | 100 | 100 | 1958 | 0.028 | 0 | 301 |
| `/nevado/` | 99 | 100 | 100 | 100 | 1959 | 0.016 | 0 | 134 |
| `/impresszum/` | 100 | 100 | 100 | 100 | 1356 | 0 | 0 | 72 |

TBT on `/idovonal/` is at the 100 ms limit. It is the same noisy figure that feature 018 measured at 48–148 ms over five runs; this change adds no work at load.
