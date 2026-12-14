# Implementation Plan: Visual design from the graphic implementation guide

**Branch**: `master` (direct) | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/018-visual-design-guide/spec.md`

## Summary

The site is restyled to match the owner's graphic guide (v5) without changing content, URLs or data, except for three approved wording changes.

- **Fonts**: the body font becomes Carlito, and the display face Cormorant Garamond drops to weight 400 ([R1](research.md#r1-body-font-carlito-from-fontsource), [R2](research.md#r2-display-weight-400)).
- **Colours**: the guide's six colours replace the current token values ([R4](research.md#r4-palette-guide-values-under-the-existing-token-names)).
- **Icons**: the supplied icon pack replaces most of the Lucide icons. It is inlined through the existing `icons.ts` helper ([R3](research.md#r3-icons-the-supplied-pack-inlined-through-srclibiconsts)).
- **Home page**:
  - the hero gets the tilted plan print;
  - the stories, themes and background articles become the framed panels of guide chapters 02–03;
  - the page ends with a two-column closing band and a dark footer.
- **`/idovonal/` header**:
  - the four eras become a tinted band;
  - the scale gets an inline copy kept in sync with the floating one ([R6](research.md#r6-scale-inline-in-the-header-the-floating-control-stays));
  - the total and the current view count sit at the top right.
- **Theme pages** get a framed header, icon links and icon rows under „További témák”. Music entries become tinted cards.
- **Shared pieces**:
  - the mobile menu swaps „Menü” for „Bezárás” using CSS only ([R7](research.md#r7-mobile-menu-css-state-from-the-popover-no-new-script));
  - the image viewer gets a dark caption bar with − and + buttons ([R8](research.md#r8-image-viewer-photoswipe-ui-registration));
  - a directly targeted event gets an accent frame ([R10](research.md#r10-direct-arrival-frame)).

## Technical Context

**Language/Version**: TypeScript 6.0.3 on Node 22 (existing), Astro components and plain CSS

**Primary Dependencies**:

- Existing: Astro 7.3.3, photoswipe 5.4.4, lucide-static 1.47.0 (now partly used), sharp 0.35.4.
- Font sources (devDependencies):
  - `@fontsource/cormorant-garamond` 5.3.0, existing;
  - `@fontsource/carlito` 5.3.1, new, replacing `@fontsource/source-sans-3` 5.3.0.
- Subsetting: fonttools 4.65.0 through `uvx`, existing.

**Storage**: Files only.

- New `src/icons/*.svg`, 23 icons copied from the owner's pack.
- Regenerated `src/fonts/*.woff2`.
- No editorial data changes.

**Testing**:

- Vitest unit and site tests, html-validate, linkinator `--check-fragments`, Lighthouse CI (existing).
- New: `tests/unit/icons.test.ts` and new describes in `tests/site/output.test.ts`.
- Browser checks with the scratch puppeteer scripts, and screenshots for the owner ([quickstart.md](quickstart.md)).

**Target Platform**: Static site on Firebase Hosting. Evergreen browsers plus the iOS and Android defaults. `:has()` and `popover` are available in all of them.

**Project Type**: Static website (single project)

**Performance Goals**: `/` and `/idovonal/` keep the thresholds of feature 017:

- Performance ≥ 95, Accessibility ≥ 95, SEO 100;
- LCP ≤ 2.5 s, CLS ≤ 0.05, TBT ≤ 100 ms;
- total weight ≤ 512 KB.

The font payload stays ≤ 150 KB, expected about 76 KB.

**Constraints**:

- No content, URL, anchor, data, consent or analytics change, except for the wording in FR-009, FR-012 and FR-014.
- Article bodies keep their layouts.
- Everything works without JavaScript, as today.
- Targets are at least 44 × 44 px.
- No horizontal overflow from 320 px.
- Reduced motion is respected.

**Scale/Scope**:

- 14 pages take the new frame. Five are reworked in depth: `/`, `/idovonal/`, the six theme pages through one template, `/idovonal/zene/` and `/impresszum/`.
- About 15 components, 5 stylesheets and 3 scripts are touched.
- 23 icons and 8 font files.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|---|---|---|
| I. Static HTML First | Pass | Only styles, markup details and icons change. The menu, theme switcher, legend and source criticism stay native disclosures or popovers. The „Menü”/„Bezárás” swap is CSS only. Without JS, the full timeline still shows every event, and both scale controls stay hidden as today. One H1 per page and the heading order are unchanged. The home sections keep their H2s, and the closing band gains two H2s in place of one. |
| II. Performance Budget | Pass, with the inherited deviation | Fonts grow from about 52 KB to about 76 KB. Inline icons add a few hundred gzip bytes per page; `/idovonal/` is measured, and a sprite ([R3](research.md#r3-icons-the-supplied-pack-inlined-through-srclibiconsts)) is the fallback if it grows by more than 3 KB. The four home card images are below the fold, lazy-loaded and served as `<Picture>`. `/idovonal/` keeps its recorded over-100 KB initial view (feature 015/017). No new exception is expected. Lighthouse decides at release. |
| III. Mobile-First Responsive | Pass | Styles are authored mobile-first. The guide sizes use `clamp()` and grid. The overflow check covers 320, 360, 768, 940, 941 and 1280 px, and this feature fixes the `/impresszum/` overflow inherited from 017. Every target is 44 × 44 px. |
| IV. Minimalism | Pass | Net zero packages: Carlito replaces Source Sans 3. Two font families, WOFF2, subset, `font-display: swap`. The new JS is a few lines in `timeline-scope.ts` and `lightbox.ts`, on pages that already load them. The site-wide JS total stays over 20 KB, as recorded since feature 001. No external requests. |
| V. Rich Metadata | Pass | Titles, descriptions, canonicals, JSON-LD and the sitemap are untouched. The new card images are decorative (`alt=""`) because the link text names them. Existing alt texts stay. |

**Post-design re-check**: unchanged. The design adds no runtime dependency, no route and no data field. The only new asset types are 23 small SVG sources and the replacement fonts, both justified above.

## Project Structure

### Documentation (this feature)

```text
specs/018-visual-design-guide/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── design-tokens.md     # colours, type, focus, spacing the CSS must expose
│   ├── icons.md             # icon ids, roles and where each is used
│   └── page-markup.md       # per-page structure and labels the tests rely on
├── checklists/requirements.md
├── screens/                 # owner review screenshots (created during implementation)
└── tasks.md                 # /speckit-tasks
```

### Source Code (repository root)

```text
package.json, pnpm-lock.yaml        # swap @fontsource/source-sans-3 → @fontsource/carlito 5.3.1
scripts/subset-fonts.sh             # Carlito 400/700 (--no-hinting), Cormorant 400 normal+italic
src/fonts/                          # regenerated woff2 + LICENSE files
src/icons/                          # NEW: 23 currentColor SVGs from D18-ikonok-v5 + README.md
src/lib/icons.ts                    # loads src/icons, keeps Lucide only where the pack has no icon
src/styles/
├── tokens.css                      # palette, @font-face, type scale, --d18-accent
├── base.css                        # header, mobile menu, footer band, buttons, focus, links with icons
├── home.css                        # hero, plan print, stories, theme grid, article cards, closing band
├── timeline.css                    # timeline header, era band, inline scale, subnav, cards, music, theme footer
└── story.css                       # retune era colours only where contrast needs it
src/components/
├── SiteHeader.astro, SiteFooter.astro
├── ThemeCard.astro, ThemeHeader.astro, ThemeFooter.astro, ThemeSelection.astro
├── TimelineSubnav.astro, TimelineEraNav.astro, Legend.astro, ScopeSlider.astro
├── TimelineEvent.astro, MusicEntry.astro, EvidenceFigure.astro
src/pages/
├── index.astro                     # hero, panels, closing band, new headings
├── idovonal/index.astro            # header panel: totals, eras, inline scale, legend
├── idovonal/[theme].astro, idovonal/zene/index.astro
└── impresszum/index.astro          # lead paragraph, label rename, overflow fix
src/scripts/
├── timeline-scope.ts               # sync every .scope__range
└── lightbox.ts                     # close label, −/+ zoom, caption
tests/unit/icons.test.ts            # NEW
tests/site/output.test.ts           # new describes for the contracts
README.md                           # fonts, icons, design tokens
```

**Structure Decision**: Single static project, as in features 001–017. The design lives in the existing token and component files. The only new folder is `src/icons/`, because the pack is a source asset that the build inlines.

## Phases

- **Phase 0**: [research.md](research.md). All questions are resolved, and the spec has no open markers.
- **Phase 1**: [data-model.md](data-model.md), [contracts/](contracts/) and [quickstart.md](quickstart.md).
- **Phase 2**: `/speckit-tasks`. Suggested order:
  1. tokens, fonts and icons, the foundation every story needs;
  2. site frame (US4) and visual basics (US5);
  3. home page (US1);
  4. timeline header and subnav (US2);
  5. theme pages and music (US3);
  6. tests, measurements and screenshots.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| `/idovonal/` keeps its over-100 KB compressed initial view (inherited from feature 015/017) | The page is the full chronology as static HTML (Principle I). This feature adds only icons and styles to it. | Splitting or lazy-loading the chronology is out of scope and would break old links and the no-JS rule. |
| Site-wide JS stays over 20 KB (inherited since feature 001) | The new code is a few lines in scripts the pages already load. | Dropping the floating scale or the viewer's zoom would go against the clarification and guide 6D. |
