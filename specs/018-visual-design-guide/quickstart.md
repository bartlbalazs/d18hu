# Quickstart: checking the restyle

## Prerequisites

```bash
export PATH="$HOME/.nvm/versions/node/v22.23.2/bin:$PATH"
corepack pnpm install --frozen-lockfile
```

Lighthouse also needs `CHROME_PATH=/snap/bin/chromium`. The browser checks use `puppeteer-core` from `node_modules/.pnpm` with `/snap/bin/chromium`, as in feature 017.

After a font change:

```bash
corepack pnpm fonts:subset
ls -l src/fonts
```

Expected: 8 font files, 4 for each family, about 76 KB in total.

## Automated checks

```bash
corepack pnpm test
corepack pnpm check
corepack pnpm build:draft && corepack pnpm test:site
corepack pnpm build:release && corepack pnpm test:site
corepack pnpm lighthouse
```

Expected:

- All unit tests pass, including `tests/unit/icons.test.ts`.
- `astro check` reports 0 errors.
- The site tests cover the contracts in [contracts/page-markup.md](contracts/page-markup.md) on top of feature 017's tests. html-validate and linkinator pass.
- Lighthouse passes every URL in `lighthouserc.json`, and `/` and `/idovonal/` meet the plan's Performance Goals.
- Compare the compressed size of `dist/idovonal/index.html` with the 118.8 KB gzip measured before the change. If it grows by more than 3 KB, apply the sprite fallback in [research R3](research.md#r3-icons-the-supplied-pack-inlined-through-srclibiconsts).

## Browser checks

Serve `dist/`, with `corepack pnpm preview` or the static server used in feature 017.

1. **Overflow**: open the 14 pages at 320, 360, 768, 940, 941 and 1280 px. Expected: `scrollWidth - clientWidth = 0` everywhere, including `/impresszum/`.
2. **Focus**: tab through `/`, `/idovonal/` and `/idovonal/epites/`. Expected: every stop shows the 2 px accent ring 4 px out, and every target measures at least 44 × 44 px.
3. **Menu** at 390 px:
   - Open the menu. Expected: the button reads „Bezárás”, the D18 mark is visible, the rows have arrows and „Idővonal” has the accent border on a theme page.
   - Press Esc. Expected: the menu closes, focus is on the button and it reads „Menü”.
4. **Scale**: on `/idovonal/`, move the inline scale to Ház.
   - Expected: the lower count drops the songs, the total stays the same and the „Ház” label is bold and in the accent colour.
   - Scroll into an era and open the floating control. Expected: it is also at Ház.
   - Move it to Világ and scroll back up. Expected: the inline scale reads Világ.
5. **Theme switcher** at 390 px on `/idovonal/epites/`.
   - Closed: „Építés · Témaváltás” and „← Teljes idővonal” are visible.
   - Open: 8 rows, and „Építés” has the check mark and the accent border.
   - Repeat with JavaScript disabled. Expected: the switcher still opens.
6. **Viewer**: open an evidence image.
   - Expected: a dark surface, the date, „Bezárás”, a caption with credit, and − and + that zoom.
   - Close it. Expected: focus is back on the image link.
7. **Direct arrival**: open `/#1903-dec-17-a-wright-testverek-vegrehajtjak`.
   - Expected: it lands on `/idovonal/#…`, the scale is at Világ, the card has the accent frame and the saved preference is unchanged.
8. **Music**: on `/idovonal/zene/`, press „Meghallgatom”. Expected: the player loads only now. A direct link to a song does not start it.
9. **Consent notice open** (release build): Expected: the notice buttons, the menu and the footer button are all reachable by keyboard.

## Owner review

- Take screenshots of `/`, `/idovonal/`, `/idovonal/epites/`, `/idovonal/zene/` and `/impresszum/` at 390 × 844 and 1280 × 900. Take full-page shots, plus the open menu and the open switcher.
- Save them in `specs/018-visual-design-guide/screens/`.
- Compare them with the guide note by note (SC-001), and record any deliberate difference in `report.md`.
