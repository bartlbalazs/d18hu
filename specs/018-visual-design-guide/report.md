# Report: visual design guide (feature 018)

Measured on 14 December 2026 against the release build (`pnpm build:release`), served locally.

## Screenshots

`screens/` holds the owner-review shots at 390 × 844 and 1280 × 900:

- `home`, `idovonal`, `epites`, `zene` and `impresszum` at both widths;
- `home-390-menu` (open menu) and `epites-390-temavaltas` (open theme switcher).

Pages taller than 5000 px (`/idovonal/`, `/idovonal/epites/` and `/idovonal/zene/` on a phone) are cut at 5000 px.

## Measurements

| Measure | Before (`7a837ff`) | After |
|---|---:|---:|
| `/idovonal/` HTML, gzip | 118,810 B | 118,102 B |
| `/` HTML, gzip | – | 28,058 B |
| `/idovonal/epites/` HTML, gzip | – | 31,397 B |
| `/idovonal/zene/` HTML, gzip | – | 26,355 B |
| Fonts in `src/fonts/` (8 WOFF2) | – | 72,256 B |

With every icon inline, `/idovonal/` grew to 124,997 B gzip, 6.2 KB over the baseline. That is over the 3 KB limit in [R3](research.md#r3-icons-the-supplied-pack-inlined-through-srclibiconsts), so the fallback was applied. The 16 icons repeated on timeline cards are now printed once per page as an in-page sprite (`iconSprite()` in `src/lib/icons.ts`), and the cards refer to it with `<use>`. This needs no extra request and adds no late paint. All other icons stay inline.

### Lighthouse (`pnpm lighthouse`, one run per page)

| Page | Perf. | A11y | BP | SEO | LCP | TBT | CLS |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/` | 99 | 100 | 100 | 100 | 2.0 s | 0 ms | 0 |
| `/idovonal/` | 97 | 100 | 100 | 100 | 1.8 s | 143 ms | 0 |
| `/idovonal/epites/` | 99 | 100 | 100 | 100 | 1.7 s | 2 ms | 0 |
| `/idovonal/zene/` | 99 | 100 | 100 | 100 | 1.7 s | 0 ms | 0 |
| `/epulet/` | 99 | 100 | 100 | 100 | 1.8 s | 0 ms | 0.015 |
| `/epitok/` | 99 | 100 | 100 | 100 | 1.8 s | 0 ms | 0.017 |
| `/lakok/` | 99 | 100 | 100 | 100 | 2.0 s | 3 ms | 0.028 |
| `/nevado/` | 99 | 100 | 100 | 100 | 2.0 s | 0 ms | 0.016 |
| `/impresszum/` | 100 | 100 | 100 | 100 | 1.4 s | 0 ms | 0 |

In that run, the only failed assertion was the 100 ms TBT budget on `/idovonal/`. On this machine the value varies a lot between runs. Five runs each:

- before (`7a837ff`): 48–148 ms, median 135 ms;
- after: 61–141 ms, median 102 ms.

So the change does not make it worse. The budget was already unreliable here before.

### Other checks

- `pnpm test`: 188 passed. `pnpm check`: 0 errors.
- `test:site`: 216 passed in the draft build and 232 in the release build. html-validate and linkinator also passed.
- No horizontal overflow on any of the 14 pages at 320, 360, 768, 940, 941 and 1280 px (84 combinations).
- Keyboard walk with reduced motion on, through `/` (390 and 1280), `/idovonal/` (390 and 1280) and `/idovonal/epites/` (390):
  - every focus stop shows the 2 px ring;
  - every target outside running text is at least 44 × 44 px;
  - only 0.01 ms transitions run.
- Browser walk from feature 017, 57 of 57 passed:
  - forwarding of old links;
  - the scale widening on direct arrival, without changing the saved setting;
  - the legend, the image viewer and the music player;
  - the subnav, the menu, 200 % zoom and the no-JS views.
- Two-scale sync: the „Lépték” scale and the panel slider move together, the count follows, and the total stays the same.
- Image viewer:
  - the event date, „Bezárás” with an icon, and the caption and credit are shown;
  - − / + zoom around the centre;
  - focus returns to the opener.
- Menu: „Menü” switches to „Bezárás”, Esc closes it and focus returns to the button. The brand stays clickable while the menu is open.

## Deliberate differences from the guide

1. **Home panels stacked** (guide 2A/2D): „Még öt történet” and „Hét téma” sit one above the other at every width. Side by side at 1280 px, the theme rows became too cramped to read.
2. **Footer tagline dropped** (guide 3B): the dark band holds only the D18 mark, the six links and „Statisztikai beállítások”, as the guide draws it. „Egy erzsébetvárosi bérház története” is no longer in the footer.
3. **Arc note and era openers kept** on `/idovonal/`: the guide does not show them, but they carry content.
4. **Direct-arrival frame** (guide 7C): the accent frame goes around the labels and the title (`.event__head`). The date sits in its own column on desktop, so it stays outside the frame.
5. **Menu button without a border** (guide 6A): it shows the label and the icon only, as drawn. The 44 px target is kept.
6. **Card icons through an in-page sprite**, not inline (see Measurements). They look the same.
7. **Lucide icons kept** for the scope marks (house, area, Hungary, world), the „Valószínű” and „Feltételezés” marks and pause, because the pack has no drawing for them. Their stroke is thinned to 1.5 to match the pack.
8. **Hero size below 390 px**: the H1 shrinks with the screen (20vw), so „Dembinszky” fits on one line at 320 px. From 390 px it follows the guide's 66 → 107 px scale.
9. **Impresszum on phones**: below 480 px each label sits above its value, so long addresses stay readable at 320 px.

## Fixed along the way

- `--era-nav-height` was declared only on `.era-nav`. Anchors elsewhere on `/idovonal/` therefore had no valid `scroll-margin-top`, and from 940 px a directly opened event stopped under the sticky header. The variable is now on `:root`.
