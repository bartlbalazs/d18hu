# Implementation Plan: A still era bar and a scale that keeps the page in place

**Branch**: `master` (direct) | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/019-era-bar-scale-jump/spec.md`

## Summary

Two fixes on `/idovonal/`:

- **The page no longer jumps from the header scale.** The jump comes from the „keep the reader's place” logic, which anchors on the first event of the timeline even when the reader is at the header. Changes from the header slider will keep that slider still instead. The floating panel keeps anchoring on the event being read ([R1](research.md#r1-why-the-page-jumps)).
- **The era band stops following the scroll.** Its sticky rule and the extra scroll margin go. This also removes the strip of text above the band and the scale panel's overlap ([R2](research.md#r2-the-era-band-stops-following-the-scroll)).

Each era opener gets a quiet „Korszakok ↑” link back to the band, as the owner chose ([R3](research.md#r3-korszakok--at-each-era-opener)).

## Technical Context

**Language/Version**: TypeScript 6.0.3 on Node 22, Astro components and plain CSS (existing)

**Primary Dependencies**: Astro 7.3.3 and the existing icon helper `src/lib/icons.ts`. Nothing new.

**Storage**: N/A. No editorial data changes.

**Testing**:

- Vitest site tests in `tests/site/output.test.ts`, html-validate, linkinator `--check-fragments` and Lighthouse CI (existing).
- Browser checks with the scratch puppeteer scripts. The new `jump.mjs` already reproduces the bug ([quickstart.md](quickstart.md)).

**Target Platform**: Static site on Firebase Hosting, in evergreen browsers plus the iOS and Android defaults.

**Project Type**: Static website (single project)

**Performance Goals**: Unchanged from feature 018: Performance ≥ 95, Accessibility ≥ 95, SEO 100, CLS ≤ 0.05, TBT ≤ 100 ms. The change adds a few hundred bytes of HTML and some JS, and removes CSS.

**Constraints**:

- Without JS, every event still shows and all links work.
- Arrival at hidden events by link is unchanged.
- Targets are at least 44 × 44 px, with no horizontal overflow from 320 px.
- Reduced motion is respected.
- The site header stays sticky.

**Scale/Scope**:

- 1 page: `/idovonal/`.
- 2 components: `TimelineEraNav.astro` and `EraOpener.astro`.
- 1 script: `timeline-scope.ts`.
- 1 stylesheet: `timeline.css`.
- 1 page comment: `idovonal/index.astro`.
- Tests and README.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|---|---|---|
| I. Static HTML First | Pass | The back links are plain fragment links, and the band gets an `id`. Without JS everything still works, and headings are unchanged. |
| II. Performance Budget | Pass, with the inherited deviation | The change has no measurable weight. No layout shift is added. Removing the sticky band removes a repaint layer. `/idovonal/` keeps its recorded over-100 KB initial view (features 015/017/018). |
| III. Mobile-First Responsive | Pass | Below 940 px only the opener links are new. They are 44 px targets in a row that already wraps. Overflow is checked from 320 px. |
| IV. Minimalism | Pass | No dependency. The JS change stays within the existing `timeline-scope.ts`. |
| V. Rich Metadata | Pass | Titles, descriptions, JSON-LD and the sitemap are untouched. |

**Post-design re-check**: unchanged. The design adds no route, data field or asset. `arrow-up` is already in the icon pack.

## Project Structure

### Documentation (this feature)

```text
specs/019-era-bar-scale-jump/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/page-markup.md
├── checklists/requirements.md
└── tasks.md                 # /speckit-tasks
```

### Source Code (repository root)

```text
src/components/TimelineEraNav.astro   # id="korszakok" tabindex="-1"; comment no longer says sticky
src/components/EraOpener.astro        # „Korszakok ↑” link in the top row, replacing the decorative house name
src/scripts/timeline-scope.ts         # apply() takes the origin; the header slider anchors on its own block
src/styles/timeline.css               # drop sticky .era-nav, --era-nav-height and the scroll-margin override; style .era-opener__back
src/pages/idovonal/index.astro        # frontmatter comment on why the band sits between the header parts
tests/site/output.test.ts             # band id, four back links, no sticky rule for .era-nav
README.md                             # era bar no longer sticky; opener back link
```

**Structure Decision**: Single static project, as in features 001–018. Only existing files change.

## Phases

- **Phase 0**: [research.md](research.md). There are no open questions, and the spec has no markers.
- **Phase 1**: [data-model.md](data-model.md), [contracts/page-markup.md](contracts/page-markup.md) and [quickstart.md](quickstart.md).
- **Phase 2**: `/speckit-tasks`. Suggested order:
  1. the jump fix (US1), checked with `jump.mjs` before and after;
  2. the still band (US2);
  3. the back links (US3);
  4. tests, README and the regression walk.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| `/idovonal/` keeps its over-100 KB compressed initial view (inherited) | The page is the full chronology as static HTML. This feature does not change its size. | Splitting the chronology is out of scope. |
| Site-wide JS stays over 20 KB (inherited since feature 001) | The change is a few lines in a script the page already loads. | Moving the jump fix to CSS isn't possible, because the scroll correction needs JS. |
