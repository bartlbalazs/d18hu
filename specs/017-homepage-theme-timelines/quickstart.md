# Quickstart: validating the home page and themed timelines

## Prerequisites

Node 22 and pnpm through Corepack, as in the README:

```bash
export PATH="$HOME/.nvm/versions/node/v22.23.2/bin:$PATH"
corepack pnpm install --frozen-lockfile
```

Lighthouse needs Chromium:

```bash
export CHROME_PATH=/snap/bin/chromium
```

## 1. Record the baseline (before any code change)

Build the current commit and write every id of the home page to the baseline file:

```bash
corepack pnpm build:release
grep -o ' id="[^"]*"' dist/index.html | sed 's/ id="//; s/"$//' > specs/017-homepage-theme-timelines/baseline/home-anchors.txt
wc -l specs/017-homepage-theme-timelines/baseline/home-anchors.txt
```

Expected: 389 lines. Derive `src/lib/legacy/moved-anchors.json` from it by the rules in [contracts/legacy-links.md](contracts/legacy-links.md). Expected: about 201 entries.

## 2. Automated gates

```bash
corepack pnpm test
corepack pnpm check
corepack pnpm build:draft && corepack pnpm test:site
corepack pnpm build:release && corepack pnpm test:site
corepack pnpm lighthouse
```

Expected:
- Every command finishes with zero errors.
- The release build shows no draft banner.
- Linkinator reports no broken link or fragment.
- Lighthouse passes every assertion. The one possible exception is a TBT warning on `/idovonal/`, recorded in `report.md` ([research R14](research.md#r14-performance-and-the-idovonal-tbt)).

## 3. One-time content checks against plan v5

Run these on `dist/` after the release build:

| Check | Expected |
|---|---|
| `.event[data-event-id]` cards on `/idovonal/` | 173 |
| `.event--music` cards on `/idovonal/` and on `/idovonal/zene/` | 8 each, same order |
| Cards on epites, haboru, bunugyek, sport-tudomany, reklamok, utca | 27, 27, 12, 16, 35, 26 |
| `/idovonal/haboru/`: card after `1945-jan-15-vagy-17-denes-mari-visszaemlekezese-szerint` | `1945-jan-15-vagy-17-nehany-oraval-kesobb-denes-mari-emlekezese-szerint` |
| Events with 1 / 2 / no `themes` in `editorial/events.yaml` | 123 / 10 / 40 |
| `git diff 89cc73d -- editorial/events.yaml` | only added `themes:` lines |
| Every line of `theme-tags.txt` | equals that event's `themes` in the built data |
| Környék count shown on `/idovonal/` | 128 esemény és 8 dal |

## 4. Browser walk-through (Chromium, release build)

Serve `dist/` (`corepack pnpm preview`) and check each step.

**Old links.** Open each address in a fresh tab, then press Back.
- Expected: the results in the table in [contracts/legacy-links.md](contracts/legacy-links.md).
- Repeat the Wright link after saving „Ház” with statistics consent. It must show at Világ, and after a reload of `/idovonal/` the saved scope must still be Ház.
- Repeat with reduced motion turned on in DevTools rendering: no smooth scrolling.

**Home page.**
- At 360 × 800 and default text size, the main button is visible without scrolling, and the three quick links follow it.
- At 1280 px, the plan detail overlaps the lower left of the façade, and the whole stamp is visible.
- Each of the six featured links opens its target with the heading below the sticky header. Back returns to the home page.

**Themes.**
- On `/idovonal/bunugyek/`, „A teljes idővonalon” on Tarcsai shows the same card, title in view, on `/idovonal/`. That holds even when the saved scope is Ház.
- The source criticism and the image zoom work on a theme card.
- On `/idovonal/zene/`, „Meghallgatom” loads one player, and no request goes to YouTube before that.

**Navigation.**
- At 320, 360, 768, 940, 941 and 1280 px, nothing scrolls horizontally on `/`, `/idovonal/`, one theme or the Impresszum, also with the consent notice open.
- The header shows six items, and the subnav opens with „Témaváltás” below 940 px.
- Tab through each of these pages: every control is reachable and visibly focused, including at 200% zoom.
- On a theme page, only the theme is `aria-current="page"` in the subnav, and Idővonal shows the parent marker without `aria-current`.

**No JavaScript** (DevTools, disable JavaScript):
- `/idovonal/` shows all 181 cards and no slider.
- The subnav and legend open natively.
- Theme pages work as normal.

## 5. Report

Record the following in `report.md`:
- the Lighthouse values for `/`, `/idovonal/`, `/idovonal/epites/` and `/idovonal/zene/` (Performance, A11y, SEO, LCP, CLS, TBT, total weight);
- the brotli size of each page's HTML;
- the JS total;
- any TBT deviation, with the fixes tried;
- the copy from [research R17](research.md#r17-copy-the-plan-does-not-supply), for the owner to confirm.
