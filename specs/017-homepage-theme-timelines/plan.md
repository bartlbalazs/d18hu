# Implementation Plan: Home page and themed timelines

**Branch**: `master` (direct) | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/017-homepage-theme-timelines/spec.md`

## Summary

The full chronology moves unchanged from `/` to `/idovonal/`. The new `/` opens with the question of who designed the house: façade photo, the Mellinger stamp from the Épület article and one button to `/epulet/#mellinger`. Below it come five story links, the seven themes, the four background articles and a short sources note.

The themes are built from one new editorial file, `editorial/themes.yaml`, plus an optional `themes` list on each event in `editorial/events.yaml`. The six event themes become `/idovonal/<slug>/` from one dynamic route; music gets its own `/idovonal/zene/` page. Theme pages reuse the existing event and music cards with two additions: a configurable title level and links to the full timeline and to the top of the theme. All texts and tags come from plan version 5; the tags are copied in once from `theme-tags.txt`.

Old links such as `/#<event-id>` keep working. A small inline script in the head of `/` checks the fragment against a list of anchors recorded before the move and replaces the address with the same anchor on `/idovonal/`. There the existing scope script widens the scope just enough, without saving it, and moves focus to the title.

The header gets six fixed items (Idővonal first). The era links leave the global menu for a jump bar on `/idovonal/`, and a local menu („Az idővonal témái”) connects the eight timeline views.

## Technical Context

**Language/Version**: TypeScript 6.0.3 on Node 22 (existing); content in Markdown and YAML

**Primary Dependencies**: Astro 7.3.3, yaml 2.9.1, remark-parse 11.0.0 + remark-gfm 4.0.1, unified 11.0.5, photoswipe 5.4.4 (all existing; none added)

**Storage**: Files: new `editorial/themes.yaml`; new optional `themes` field in `editorial/events.yaml`; frozen anchor list `src/lib/legacy/moved-anchors.json`

**Testing**: Vitest unit and site tests, html-validate, linkinator with `--check-fragments`, Lighthouse CI (existing). The inline forwarding script is run in `node:vm` by a site test. The browser walk-through is in [quickstart.md](quickstart.md).

**Target Platform**: Static site on Firebase Hosting; evergreen browsers plus iOS/Android defaults

**Project Type**: Static website (single project)

**Performance Goals**: `/` and `/idovonal/` each meet Performance ≥ 95, Accessibility ≥ 95, SEO 100, LCP ≤ 2.5 s, CLS ≤ 0.05, TBT ≤ 100 ms and total weight ≤ 512 KB. The one allowed exception is TBT on `/idovonal/` ([R14](research.md#r14-performance-and-the-idovonal-tbt)).

**Constraints**:
- Every page works without JavaScript; only old-fragment forwarding needs it.
- No new dependency.
- Event text, dates, sources, certainty and order stay untouched. The only field added to `events.yaml` is `themes`.
- Article text stays unchanged; only one `id` is added on Lakók.
- New prose avoids the long dash.

**Scale/Scope**: 14 content routes (5 new). 173 events, of which 133 are tagged (143 theme appearances). 8 songs, 6 featured links, 4 article teasers, about 200 forwarded anchors.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|---|---|---|
| I. Static HTML First | Pass | All 14 pages are pre-rendered. Theme pages, subnav (`details`/`summary`), legend and era bar work without JS. Without JS, `/idovonal/` shows every event and hides the slider, as today. Old home-page fragments can't be forwarded without JS, because the server never sees them. The always-visible „Teljes idővonal” link is the fallback, as the spec accepts. |
| II. Performance Budget | Pass with recorded deviations | `/` drops the chronology and should land far below every budget. `/idovonal/` carries today's home page minus the hero photo, so it inherits the over-100 KB initial view (feature 015) and a TBT of 104–160 ms. R14 sets the order of targeted fixes. Whatever TBT is still measured after them is recorded in Complexity Tracking, as clarified. |
| III. Mobile-First | Pass | The home layout is mobile-first and turns into two columns at 940 px. Subnav and era bar wrap without horizontal scrolling. Targets are at least 44 × 44 px, and all widths in SC-006 are checked. |
| IV. Minimalism | Pass with an inherited deviation | No dependency is added. New JS: the inline forwarder plus its anchor list (about 2.5 KB gzipped), the moved era-bar code (less than it adds to `site-menu.ts`, net about 0) and a few lines for the legend and focus. The home page no longer loads the lightbox, music player or scope script. The site-wide total stays over the 20 KB cap, as recorded since feature 001. |
| V. Metadata | Pass | Each new page gets its own title, description, canonical, OG/Twitter tags, `WebSite` and `BreadcrumbList`. `Event` and `ImageObject` URLs move to `/idovonal/#<id>`. The sitemap is built from the route list and the theme data and lists 14 URLs. |
| Technical constraints | Pass | Theme texts and tags live in plain YAML that a non-developer can edit. Addresses are generated, not typed. |

**Post-design re-check**: Still passes. The design adds:
- one YAML file;
- one optional event field;
- one theme assembly module with its validation;
- four page files and five small components;
- one inline script;
- about 250 lines of CSS.

It removes `Hero.astro` and the era part of the global menu. Deviations are only those inherited or allowed by the clarification; see below.

## Project Structure

### Documentation (this feature)

```text
specs/017-homepage-theme-timelines/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── themes-data.md        # editorial/themes.yaml + events.yaml themes field
│   ├── pages.md              # routes, page anatomy, navigation, cards
│   └── legacy-links.md       # moved-anchor list, forwarding and arrival behaviour
├── theme-tags.txt            # verified tag list from plan v5 (input of the one-off transfer)
├── baseline/home-anchors.txt # every id of today's dist/index.html, recorded before the move (FR-012)
├── report.md                 # measurements, deviations, copy for owner review
├── checklists/requirements.md
└── tasks.md                  # /speckit-tasks
```

### Source Code (repository root)

```text
editorial/themes.yaml                 # NEW opening, 5 featured, 7 themes, 4 articles
editorial/events.yaml                 # + themes: [..] on 133 entries
editorial/site.yaml                   # hero.eyebrow for the home page; subtitle dropped
src/lib/editorial/schema.ts           # themes field on events; themesEditorialSchema
src/lib/editorial/assemble.ts         # TimelineEvent.themes
src/lib/themes/build.ts               # NEW themes, featured targets and articles, with build errors
src/lib/nav/pages.ts                  # NEW the four article pages + Impresszum, used by header, footer, themes
src/lib/site-data.ts                  # loads themes.yaml, exposes themes, opening, featured, articles
src/lib/legacy/moved-anchors.json     # NEW frozen list shipped to the forwarder
src/lib/statistics/events.ts          # era_select comes from the era bar, not the menu
src/lib/seo/jsonld.ts                 # event/image URLs under /idovonal/
src/pages/index.astro                 # REWRITTEN home page
src/pages/idovonal/index.astro        # NEW full chronology (today's index content)
src/pages/idovonal/[theme].astro      # NEW six event themes
src/pages/idovonal/zene/index.astro   # NEW music page
src/pages/sitemap.xml.ts              # 14 routes
src/pages/lakok/index.astro           # id="petrovits-robert" on one h3
src/pages/impresszum/index.astro      # intro paragraph; privacy text updated
src/components/SiteHeader.astro       # six items, parent marker
src/components/SiteFooter.astro       # same six links; no year range
src/components/TimelineSubnav.astro   # NEW „Az idővonal témái”
src/components/TimelineEraNav.astro   # NEW era jump bar on /idovonal/
src/components/ThemeHeader.astro      # NEW kicker, h1, intro, related articles
src/components/ThemeFooter.astro      # NEW two related themes + full timeline
src/components/LegacyLinkForwarder.astro  # NEW inline head script for /
src/components/TimelineEvent.astro    # headingLevel, fullTimelineHref
src/components/MusicEntry.astro       # headingLevel, fullTimelineHref
src/components/Legend.astro           # becomes a closed disclosure with a short visible line
src/components/Hero.astro             # REMOVED
src/layouts/Base.astro                # head slot for the forwarder
src/scripts/site-menu.ts              # era tracking removed
src/scripts/era-nav.ts                # NEW era tracking for the jump bar (moved code)
src/scripts/timeline-scope.ts         # widen without storing, focus target, open legend on #jelmagyarazat
src/styles/home.css                   # NEW home page only
src/styles/base.css, timeline.css     # header row, subnav, era bar, theme pages
lighthouserc.json                     # + /idovonal/, one image theme, /idovonal/zene/
tests/unit/themes.test.ts             # NEW schema and validation cases
tests/unit/statistics.test.ts         # era bar
tests/site/output.test.ts             # timeline tests point at /idovonal/; new page tests
README.md                             # pages, theme data, tagging an event
specs/001-d18-history-timeline/contracts/editorial-metadata.md  # themes field
```

**Structure Decision**: This is the existing single static-site project. The chronology code moves to `/idovonal/` as is. New logic sits in `src/lib/themes/`, and new markup is made of small components that reuse the existing cards.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| `/idovonal/` inherits today's over-100 KB compressed initial view (HTML 82 KB brotli plus inline CSS and JS, measured after feature 016) | The page is the full chronology as static HTML (Principle I). Moving it only takes away the hero. | Splitting the chronology into era pages would break every old link and the scope slider's whole-page model. Loading the text on demand would break the no-JS rule. |
| `/idovonal/` TBT may stay above 100 ms (baseline 104–160 ms) | Clarified on 2026-12-14: try R14's targeted fixes first, then release with the measured value recorded here. **Measured on the release build, 2026-12-14: 0, 7 and 7 ms over 3 runs, 68 ms in the `pnpm lighthouse` gate. No fix or TBT warning was needed** ([report.md](report.md)). | Dropping content to meet TBT is ruled out by the spec. |
| Site-wide JS stays over 20 KB (inherited since 001). The forwarder adds about 2.5 KB gzipped, inline on `/` only. | Old shared links must keep working (FR-013). The fragment never reaches the server, so only a script can forward it. | A rule-based forwarder without a list would also send unknown fragments away, which the spec forbids. The `-cim` rule halves the list. |
