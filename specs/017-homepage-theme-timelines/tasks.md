---

description: "Task list for feature 017: home page and themed timelines"
---

# Tasks: Home page and themed timelines

**Input**: Design documents from `specs/017-homepage-theme-timelines/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: Included. The plan's testing approach ([research R16](research.md#r16-testing-approach)) and SC-007 ask for unit and site tests. Content counts are checked once in the quickstart, not pinned in tests.

**Organization**: Tasks are grouped by user story. US2, US1 and US4 are all P1. They run in that order because the home page can only be replaced after the chronology has moved, and the move may only be released together with the old-link forwarding.

**Environment** for every command: `export PATH="$HOME/.nvm/versions/node/v22.23.2/bin:$PATH"`, then `corepack pnpm …`. Lighthouse also needs `CHROME_PATH=/snap/bin/chromium`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: the user story from spec.md (US1–US6)

---

## Phase 1: Setup (baseline before any code change)

**Purpose**: Record what the current home page exposes before anything moves (FR-012).

- [X] T001 At the current commit, before any source change, run `corepack pnpm build:release` and write every `id` of `dist/index.html`, one per line in document order, to specs/017-homepage-theme-timelines/baseline/home-anchors.txt (command in [quickstart.md](quickstart.md) step 1). Expect 389 lines; stop and report if the count differs.
- [X] T002 Create src/lib/legacy/moved-anchors.json from the baseline by the rules in [contracts/legacy-links.md](contracts/legacy-links.md). It is a JSON array in document order that leaves out:
  - `fomenu`, `menu-korszakok`, `menu-oldalak`, `tartalom`, `statisztika`, `statisztika-cim`;
  - `hero-title`;
  - every `<x>-cim` whose `<x>` is listed.

  Expect about 201 entries. Check that `kiemelt`, `tovabbi-tortenetek`, `temak`, `irasok` and `tartalom` are absent. The file is frozen and is never regenerated from data.

---

## Phase 2: Foundational (blocking prerequisites)

**Purpose**: Theme data, its validation and the card props that every story uses.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T003 [P] Create src/lib/nav/pages.ts as the single list of global pages: ordered `{ key, href, label }` for `idovonal` `/idovonal/` Idővonal, `epulet` `/epulet/` Épület, `epitok` `/epitok/` Építők, `lakok` `/lakok/` Lakók, `nevado` `/nevado/` Névadó, `impresszum` `/impresszum/` Impresszum. Also export the `ArticlePage` type and the list `epulet`, `epitok`, `lakok`, `nevado` ([data-model.md](data-model.md#global-page-entry-srclibnavpagests)).
- [X] T004 [P] In src/pages/lakok/index.astro, add `id="petrovits-robert"` to the existing `<h3>Petrovits Róbert: húsz év távolságából</h3>` (around line 248), with no text change (FR-018). It is done this early because the build's article-anchor check (T009) needs it.
- [X] T005 Extend src/lib/editorial/schema.ts:
  - Export the constants `EventThemeSlug` (`epites`, `haboru`, `bunugyek`, `sport-tudomany`, `reklamok`, `utca`) and `ThemeSlug` (those six plus `zene`).
  - Add the optional event field `themes`: „a non-empty list of distinct `EventThemeSlug` values”. `zene` is rejected.
  - Add `themesEditorialSchema` (`strictObject` everywhere, so unknown keys fail) for `opening`, `featured`, `themes` and `articles`, as in [contracts/themes-data.md](contracts/themes-data.md):
    - `featured` has exactly 5 items;
    - `relatedPages` has 1–2 distinct `ArticlePage` values; `relatedThemes` has 2 distinct `ThemeSlug` values;
    - `opening.target.kind` is `article`;
    - the target union is `article {page, fragment}` | `event {id, theme}` | `song {anchor}`;
    - `teaser`, `intro`, `title` and `shortLabel` are non-empty after trimming.
- [X] T006 In src/lib/editorial/assemble.ts, add `themes: EventThemeSlug[]` to `TimelineEvent`. It is empty when the editorial entry has no `themes` field; nothing else on the event changes.
- [X] T007 Copy the tags into editorial/events.yaml with a one-off script in the scratchpad, not committed ([research R2](research.md#r2-copying-the-tags-in)):
  - It reads specs/017-homepage-theme-timelines/theme-tags.txt (`<id> tag1,tag2`, or `<id>` alone).
  - It fails if any of the 173 ids is missing or appears twice in events.yaml. It never matches by title or position.
  - It sets `themes` as a flow sequence on the 133 tagged entries through the `yaml` Document API (`parseDocument`, `setIn`). Untagged events get no field.

  Afterwards check that `git diff editorial/events.yaml` only adds `themes:` lines and that 123 entries have one tag, 10 have two and 40 have none.
- [X] T008 [P] Create editorial/themes.yaml by copying the YAML block in [contracts/themes-data.md](contracts/themes-data.md) verbatim. The copy is plan v5 and is approved: no rewording.
- [X] T009 Create src/lib/themes/build.ts. It turns the parsed themes.yaml and the assembled events and songs into the objects in [data-model.md](data-model.md):
  - `Theme`, with `href`, `kind`, `items` in full-timeline order, `eras` and `count`;
  - the eight subnav `Navigation entry` items;
  - `Opening`, with `figure` resolved against the target page's figure map (`epuletFigures` in src/lib/epulet/figures.ts; error for a page without one);
  - featured items with generated `href`s;
  - background articles, with titles from pages.ts.

  Raise every build-time rule in the [validation table](data-model.md#validation), each with a message naming file, entry and field:
  - each of the 7 slugs appears exactly once, and no theme is its own related theme;
  - every event theme has at least one event, and `zene` has at least one song;
  - `articles` covers the 4 pages exactly once;
  - an `article` target's fragment exists as `id="<fragment>"` in src/pages/<page>/index.astro (read the source file);
  - an `event` target exists and carries the stated theme;
  - a `song` anchor exists;
  - the six featured URLs are distinct;
  - inline Markdown in `teaser` and `intro` renders.
- [X] T010 In src/lib/site-data.ts, load editorial/themes.yaml, validate it with `themesEditorialSchema`, run build.ts, and expose `themes`, `subnav`, `opening`, `featured` and `articles` next to the existing data.
- [X] T011 [P] Create tests/unit/themes.test.ts. It needs:
  - one failing case for every row of the [validation table](data-model.md#validation);
  - URL generation for each target kind: `/<page>/#<fragment>`, `/idovonal/<theme>/#<id>`, `/idovonal/zene/#<anchor>`;
  - item order: Tarcsai on both `bunugyek` and `sport-tudomany`, and the razzia directly followed by the soldiers in `haboru`.
- [X] T012 [P] In src/components/TimelineEvent.astro, add the optional props `headingLevel` (3 or 4, default 4) and `fullTimelineHref`, as in the card table in [contracts/pages.md](contracts/pages.md#card-additions-timelineevent-musicentry). For the visually hidden suffix, use „: {title}” instead of the contract's dash (FR-022). With neither prop set, the markup stays as it is today.
- [X] T013 [P] Add the same two props to src/components/MusicEntry.astro, with the same markup and default.
- [X] T014 Run `corepack pnpm test`, `corepack pnpm check` and `corepack pnpm build:draft`. All must pass, and the built pages must be unchanged except for the Lakók id.

**Checkpoint**: Theme data loads and is validated. No page has moved yet.

---

## Phase 3: User Story 2 - Read the full chronology at its new address (Priority: P1)

**Goal**: The whole chronology is at `/idovonal/` with every current feature. It has an era jump bar, a legend disclosure, and separate collection and view counts.

**Independent Test**: Compare `dist/idovonal/index.html` with the old home page. Check events, songs, order, scope counts, controls and the closing text, then the era bar, `#jelmagyarazat` and the page without JS.

- [X] T015 [US2] Create src/pages/idovonal/index.astro from the body of today's src/pages/index.astro, in the order given in [contracts/pages.md](contracts/pages.md#full-timeline-idovonal). Replace `Hero` with a page header:
  - kicker „Dembinszky utca 18.”, `h1` „Teljes idővonal”, lead `hero.arcNote`;
  - collection line „<N> esemény és <M> dal” from `events.length` and `music.length`.

  Metadata ([research R17](research.md#r17-copy-the-plan-does-not-supply)):
  - `path="/idovonal/"`;
  - title „Teljes idővonal, 1873–1968 – Dembinszky utca 18.”;
  - description: today's home description.

  Keep `ScopeSlider`, the eras, `TimelineClosing`, `MusicPlayer` and the scope, lightbox and print scripts.
- [X] T016 [P] [US2] Create src/components/TimelineEraNav.astro: `<nav class="era-nav" aria-label="Korszakok">` with four links `#korszak-<id>` labelled „1873–1913”, „1914–1938”, „1939–1945” and „1946–1968”. Place it after the page header in src/pages/idovonal/index.astro.

  In src/styles/timeline.css, make it sticky under the header from 940 px and static below that. On that page only, add its height to the `[id]` scroll margin from 940 px ([research R7](research.md#r7-header-footer-and-era-bar)).
- [X] T017 [US2] Create src/scripts/era-nav.ts with the era-tracking code moved from src/scripts/site-menu.ts. It uses `currentEraIndex` unchanged and sets `aria-current="location"` only on `.era-nav` links. Remove that code from site-menu.ts, and import era-nav.ts only in src/pages/idovonal/index.astro.
- [X] T018 [US2] In src/components/SiteHeader.astro, remove the era group (`menu-korszakok` heading and its `/#korszak-…` links), so no global link points at a home-page fragment.
- [X] T019 [P] [US2] Rename `ClickedLink.inMenu` to `inEraNav` in src/lib/statistics/events.ts. In src/scripts/statistics.ts, set it from `link.closest('.era-nav') !== null`. `era_select` is still sent for `#korszak-…` fragments, now on `/idovonal/`. Update the cases in tests/unit/statistics.test.ts.
- [X] T020 [US2] Turn src/components/Legend.astro into a `section` with:
  - a visible short line „Az ikonok a történet léptékét és az állítások bizonyosságát jelzik.”;
  - a closed `<details id="jelmagyarazat">` whose summary is „Jelmagyarázat” and whose body is today's four groups.

  Add `details#jelmagyarazat:not([open])` to the selector in src/scripts/print-details.ts. In src/scripts/timeline-scope.ts, open it on load and on `hashchange` when the hash targets it or anything inside it ([research R9](research.md#r9-legend-on-idovonal)).
- [X] T021 [US2] Add the current-view line „Most látható: <n> esemény és <M> dal”. It goes in the status line of src/components/ScopeSlider.astro and as a visible line above the first era in src/pages/idovonal/index.astro.
  - Pre-render one span per scope and pick it with the existing `[data-scope-count]` CSS in src/styles/timeline.css.
  - The song count is 0 at Ház. Without JS, the Világ numbers show.
  - Era counts stay events only ([research R10](research.md#r10-collection-size-versus-current-view)).
- [X] T022 [P] [US2] In src/lib/seo/jsonld.ts, change event `@id`/`url` and `ImageObject` URLs from `/#<id>` to `/idovonal/#<id>`; keep the node ids `/#website` and `/#building`. `/idovonal/` gets `WebSite`, `BreadcrumbList`, `ApartmentComplex` and the event and song `ImageObject` nodes ([research R13](research.md#r13-search-metadata)).
- [X] T023 [P] [US2] Add `/idovonal/` to src/pages/sitemap.xml.ts.
- [X] T024 [US2] In tests/site/output.test.ts, point the „built timeline page”, „timeline closing”, „timeline scope” and „music layer” describes at dist/idovonal/index.html, then add these checks:
  - the era bar has four links;
  - no `href` in dist links to `/#korszak-`;
  - the legend is `details#jelmagyarazat` with its short line;
  - the collection line and the per-scope view spans exist;
  - `TimelineClosing` appears exactly once, at the end of `/idovonal/`.
- [X] T025 [US2] Run `corepack pnpm test` and `corepack pnpm build:draft && corepack pnpm test:site`. In `corepack pnpm preview`, check that `#jelmagyarazat` opens the legend, that only the era bar changes `aria-current="location"` while scrolling, and that with JS disabled all cards show and no slider does.

**Checkpoint**: `/idovonal/` is complete. `/` still holds the old chronology. Do not release yet.

---

## Phase 4: User Story 1 - Start with the house's own mystery (Priority: P1)

**Goal**: `/` opens with „Ki tervezte ezt a házat?”, the façade and the Mellinger stamp. Below come five stories, seven themes, four background articles and the sources note.

**Independent Test**: Open `/` at 360 × 800 and at 1280 px. Check section order, texts, both images and every link target.

- [X] T026 [US1] In editorial/site.yaml, set `hero.eyebrow` to „Egy erzsébetvárosi bérház története” and remove `hero.subtitle`. Remove `subtitle` from the hero schema in src/lib/editorial/schema.ts, and from any audit or use of it.
- [X] T027 [P] [US1] Create src/styles/home.css, mobile-first, using `--d18-paper-alt` and `--d18-rule`, with one prominent button style ([research R11](research.md#r11-home-page-images)):
  - **Below 940 px**: one column. Text, button and quick links come first, then the image pair.
  - **From 940 px**: a two-column grid with text left and façade right. The plan detail overlaps the façade's lower left corner through a negative margin, and the stamp stays fully visible.
  - **Narrow or enlarged text**: below 360 px or at large text sizes, the image pair stacks.
  - **Theme cards**: one column, two from 940 px.
- [X] T028 [US1] Rewrite src/pages/index.astro following [contracts/pages.md](contracts/pages.md#home-page-):
  - **Sections**: `section#kiemelt`, `section#tovabbi-tortenetek`, `section#temak`, `section#irasok`, then the sources section, all from `site-data`. Import `home.css` only here.
  - **`h1`**: `hero.title` + `hero.titleAccent`. The opening title is an `h2`.
  - **Images**: both through `astro:assets` `Picture`, inside a plain `figure`.
    - Façade: `eager` and `fetchpriority="high"`, with credit, licence and crop note.
    - Plan detail (`opening.figure`): `eager` and uncropped, with alt from the article figure and caption `opening.figureCaption`.
  - **Story rows**: each is one `a` holding the kicker and the title.
  - **Theme cards**: each is one link with title, teaser and derived „<n> esemény” or „<n> dal”. The last card is „Teljes idővonal” with „<N> esemény és <M> dal a ház, a környék és a világ történetéből.”
  - **Sources section**: „Írjon nekünk!” links to `/impresszum/`.
  - **Metadata**: title „Dembinszky utca 18. – egy erzsébetvárosi bérház története” and the description from [research R17](research.md#r17-copy-the-plan-does-not-supply).
  - **Not on the page**: `ScopeSlider`, `Legend`, `MusicPlayer`, `TimelineClosing`, any `.event`, and the scope, lightbox and print scripts.
- [X] T029 [US1] Delete src/components/Hero.astro and the `.hero*` rules it leaves unused in src/styles/timeline.css. First check with grep that nothing else uses them.
- [X] T030 [P] [US1] In src/components/SiteFooter.astro, replace the second line's year range with „Egy erzsébetvárosi bérház története”.
- [X] T031 [US1] Add a „home page” describe to tests/site/output.test.ts:
  - **Headings**: exactly one `h1`, the house name; the opening title is an `h2`.
  - **Sections**: in the order of [contracts/pages.md](contracts/pages.md#home-page-).
  - **Links**: the main link is `/epulet/#mellinger`. The five story items each contain exactly one `a` and nothing else interactive. The six featured hrefs are distinct.
  - **Images**: both have `width` and `height`; the façade has `fetchpriority="high"`.
  - **Absent from `/`**: `.event`, scope, player, lightbox and print scripts, and the closing.
  - **No year range**: none in the kicker or footer.

**Checkpoint**: `/` is the new home page. Its theme links resolve only after Phase 6, so the full `test:site` link check passes from then on.

---

## Phase 5: User Story 4 - Old links keep working (Priority: P1)

**Goal**: `/#<moved-id>` lands on the same target on `/idovonal/`. The scope widens just enough without being saved, the target shows below the header, focus moves to it, and Back does not loop.

**Independent Test**: Open every row of the table in [contracts/legacy-links.md](contracts/legacy-links.md) in a fresh tab and with Back, with and without a saved scope.

- [X] T032 [US4] Add a named `head` slot to src/layouts/Base.astro, rendered in `<head>` before the other scripts.
- [X] T033 [US4] Create src/components/LegacyLinkForwarder.astro: one `is:inline` script that gets src/lib/legacy/moved-anchors.json through `define:vars` and implements the forwarder pseudocode in [contracts/legacy-links.md](contracts/legacy-links.md#forwarder-inline-script-in-the-head-of-):
  - run on start and on `hashchange`;
  - decode with `decodeURIComponent` in `try`, and ignore failures;
  - accept `<x>-cim` for a listed `<x>`;
  - forward with `location.replace('/idovonal/' + location.search + location.hash)`.

  Include it in the `head` slot of src/pages/index.astro only.
- [X] T034 [US4] Change the arrival behaviour in src/scripts/timeline-scope.ts ([contracts/legacy-links.md](contracts/legacy-links.md#arrival-on-idovonal-in-timeline-scopets), [research R6](research.md#r6-arriving-at-a-target-on-idovonal)):
  - `revealLinkedEvent` widens to `narrowestScopeFor(category)` (songs: Környék), never further, and no longer calls `store()`. Only slider and tick input store.
  - After `scrollIntoView()` with the default behaviour, focus `#<id>-cim`, or else the target, adding `tabindex="-1"` if needed and using `preventScroll: true`.
  - This runs on load and on `hashchange` for any target inside the timeline.
- [X] T035 [US4] Add a „legacy links” describe to tests/site/output.test.ts:
  - **List invariants**:
    - every id in moved-anchors.json, and the `-cim` of every listed card, exists exactly once in dist/idovonal/index.html;
    - no listed id exists in dist/index.html;
    - `kiemelt`, `tovabbi-tortenetek`, `temak`, `irasok` and `tartalom` are not listed.
  - **Forwarder**: extract the inline forwarder from dist/index.html and run it in `node:vm` with a stub `location`, once for every input row of the contract table. That includes `?utm_source=x`, `%` and a `-cim` id. Assert whether `replace` was called and with which URL.
- [X] T036 [US4] In `corepack pnpm preview`, do the „Old links” browser walk-through from [quickstart.md](quickstart.md) step 4:
  - Wright and Illés from a fresh tab, then Back;
  - Wright after saving „Ház”, and after a reload the saved scope is still Ház;
  - reduced motion on.

**Checkpoint**: The MVP (Phases 1–5) is complete and releasable together.

---

## Phase 6: User Story 3 - Browse a themed selection (Priority: P2)

**Goal**: Six event-theme pages and the music page, connected by the local menu „Az idővonal témái”.

**Independent Test**: Open each of the seven pages. Check order, counts, card features, the local menu at 360 px with and without JS, and „A teljes idővonalon”.

- [X] T037 [P] [US3] Create src/components/ThemeHeader.astro with:
  - `header#tema-eleje`;
  - the kicker „Az idővonal témái” and the `h1` theme title;
  - one intro paragraph (`introHtml`);
  - „Kapcsolódó írások” with the theme's 1–2 article links from pages.ts.
- [X] T038 [P] [US3] Create src/components/ThemeFooter.astro: `h2` „További témák”, the two related themes (title and teaser), each one link, then a link „Teljes idővonal” to `/idovonal/`.
- [X] T039 [P] [US3] Create src/components/TimelineSubnav.astro with the markup in [contracts/pages.md](contracts/pages.md#timeline-subnav):
  - `nav aria-label="Az idővonal témái"`;
  - on theme pages only, the `subnav__home` link outside the disclosure;
  - a `details` whose `summary` reads „<current label> · Témaváltás”;
  - an `ol` of the eight subnav entries, the current one with `aria-current="page"`.

  Add the styles to src/styles/timeline.css ([research R8](research.md#r8-the-local-menu-az-idővonal-témái)):
  - from 940 px, hide the summary and show the list as a wrapping row through `::details-content` with `display: contents`;
  - links at least 44 × 44 px;
  - no horizontal overflow at 320 px.
- [X] T040 [US3] Create src/pages/idovonal/[theme].astro. `getStaticPaths` builds exactly the six event themes from `site-data`. The page holds `ThemeHeader`, `TimelineSubnav`, then `ol.timeline` with `TimelineEvent` cards (`headingLevel={3}`, `fullTimelineHref="/idovonal/#<id>"`), then `ThemeFooter` ([contracts/pages.md](contracts/pages.md#theme-pages-idovonalslug-idovonalzene)).
  - **Headings** ([research R4](research.md#r4-heading-levels-and-era-labels-on-theme-pages)): an `h2` era label before the first card of each era when the theme has 2 or more eras. Otherwise a visually hidden `h2` „A válogatás eseményei”.
  - **Scripts**: lightbox and print only. No slider, no legend, no `data-scope`.
  - **Metadata**: title „<theme title> – Dembinszky utca 18.”, description `teaserText`.
  - **JSON-LD**: `WebSite`, a three-step `BreadcrumbList` (house › Teljes idővonal › theme) and this page's `ImageObject` nodes. Add any helper to src/lib/seo/jsonld.ts.
- [X] T041 [US3] Create src/pages/idovonal/zene/index.astro with the same structure for the `zene` theme:
  - all 8 songs in year order as `MusicEntry` with `headingLevel={3}` and `fullTimelineHref="/idovonal/#<anchor>"`;
  - exactly one `MusicPlayer`, which loads YouTube only after „Meghallgatom”.
- [X] T042 [US3] Add `TimelineSubnav` to src/pages/idovonal/index.astro, between the page header and the era bar (current entry: Teljes idővonal).
- [X] T043 [P] [US3] Add the theme-page styles to src/styles/timeline.css: era label `h2`, `.event__more` line, `ThemeHeader` and `ThemeFooter`.
- [X] T044 [US3] Make src/pages/sitemap.xml.ts list exactly the 14 routes (static pages plus the seven themes from the data), each once, without fragments.
- [X] T045 [US3] Add a „theme pages” describe to tests/site/output.test.ts:
  - **Routes**: seven theme pages exist; the sitemap has exactly 14 `loc`s.
  - **Order**: each event theme's card ids equal the `/idovonal/` card ids filtered by that tag, in order. The music page's song ids equal `/idovonal/`'s, in order.
  - **Page parts**: each page has its intro, 1–2 related articles, two related themes other than itself, and a „Teljes idővonal” link.
  - **Subnav**: 8 links in plan order, exactly one with `aria-current="page"`.
  - **Cards**: every card's „A teljes idővonalon” href resolves to an id on `/idovonal/`.
  - **Headings**: one `h1` per page and no skipped heading level.
  - **Player**: exactly one player on the music page.
- [X] T046 [US3] Run `corepack pnpm build:draft && corepack pnpm test:site`. The full linkinator fragment check must now pass.

**Checkpoint**: All 14 routes exist, and every home-page link resolves.

---

## Phase 7: User Story 5 - Navigate between pages (Priority: P2)

**Goal**: D18 plus six global items on every page, the same links in the footer, and correct current markers.

**Independent Test**: Tab through the header of each of the 14 pages at 320, 768, 940, 941 and 1280 px.

- [X] T047 [US5] Rebuild src/components/SiteHeader.astro from src/lib/nav/pages.ts: the `D18` brand to `/`, then the six links in order ([contracts/pages.md](contracts/pages.md#global-header-and-footer)).
  - **Layout**: from 940 px a row, if it fits; below that, the native `popover` Menü with the same links.
  - **Current marker**: the exact page gets `aria-current="page"`. On `/idovonal/<slug>/` and `/idovonal/zene/`, Idővonal gets `class="is-parent"` and no `aria-current`.
  - **Current path**: pass it from src/layouts/Base.astro.
- [X] T048 [US5] Make src/components/SiteFooter.astro list the same six links from pages.ts, plus „Statisztika beállításai” in release builds as today.
- [X] T049 [P] [US5] Add the header styles to src/styles/base.css: the header row, the `.is-parent` marker, targets at least 44 × 44 px, and no horizontal overflow at 320 px. Keep the skip link, visible focus and `[id] { scroll-margin-top }`.
- [X] T050 [US5] Adapt src/scripts/site-menu.ts to the new menu markup: it closes the popover when a link is followed, and has no era code left.
- [X] T051 [US5] Update tests/site/output.test.ts:
  - the „every page” menu test expects „Idővonal, Épület, Építők, Lakók, Névadó, Impresszum”, with `/impresszum/` last, on all 14 pages;
  - each `nav` has at most one `aria-current`;
  - theme pages carry `is-parent` on Idővonal.

**Checkpoint**: Navigation is final on every page.

---

## Phase 8: User Story 6 - Small changes to existing pages (Priority: P3)

**Goal**: The Petrovits anchor (already added in T004), the Impresszum introduction and accurate privacy text.

**Independent Test**: Open `/lakok/#petrovits-robert` and `/impresszum/` and compare with the plan.

- [X] T052 [US6] In src/pages/impresszum/index.astro, insert the intro paragraph from [contracts/pages.md](contracts/pages.md#existing-pages) directly after the `h1` and before the `dl`. Then update the privacy wording as in [research R15](research.md#r15-existing-pages-and-legal-text):
  - „ha a menüben korszakot választ” becomes „ha a teljes idővonal korszaksávján korszakot választ”;
  - „A nyitóoldal zenei bejegyzéseinél” becomes „A teljes idővonal és a zenei válogatás dalainál”, in the statistics paragraph and in „Zenei felvételek”.
- [X] T053 [US6] Update the Lakók and Impresszum describes in tests/site/output.test.ts:
  - `petrovits-robert` exists once on that `h3`;
  - the first element after the Impresszum `h1` is the intro paragraph;
  - the old phrases „a menüben korszakot” and „A nyitóoldal” are gone.

**Checkpoint**: Every user story is complete.

---

## Phase 9: Polish & cross-cutting concerns

- [X] T054 Add `/idovonal/`, `/idovonal/epites/` and `/idovonal/zene/` to the URLs in lighthouserc.json.
- [X] T055 Measure TBT on `/idovonal/` after `corepack pnpm build:release` with 3 Lighthouse runs. If it is above 100 ms, apply the fixes from [research R14](research.md#r14-performance-and-the-idovonal-tbt) one at a time, re-measuring with 3 runs after each:
  1. Defer the first visibility update and era tracking to one `requestAnimationFrame` after `load`, with a single layout read, in src/scripts/timeline-scope.ts and src/scripts/era-nav.ts.
  2. Set up `revealLinkedEvent` only when there is a hash.
  3. Add `content-visibility: auto` with `contain-intrinsic-size` on the `.timeline` lists of eras 2–4 in src/styles/timeline.css. Keep it only if anchor arrival, find-in-page and CLS still work.

  If the median is still above 100 ms, add an `assertMatrix` entry for `/idovonal/` in lighthouserc.json that warns on TBT, and record the value in the Complexity Tracking of specs/017-homepage-theme-timelines/plan.md. All other assertions stay errors.
- [X] T056 [P] Update README.md:
  - the pages (`/`, `/idovonal/`, the theme pages);
  - editorial/themes.yaml (fields, targets, what the build checks);
  - a „Tag an event with a theme” how-to under „Editing the content”;
  - the old-link forwarder and its frozen list;
  - the project layout.
- [X] T057 [P] Document the `themes` event field in specs/001-d18-history-timeline/contracts/editorial-metadata.md.
- [X] T058 Check the new copy and code text for the long dash used as punctuation (FR-022): `—`, or a spaced `–` in prose. The `<title>` separator ([research R13](research.md#r13-search-metadata)) and year ranges are exempt.
- [X] T059 Run the one-time content checks in [quickstart.md](quickstart.md) step 3 on the release build: 173 events, 8 + 8 songs, 27/27/12/16/35/26, the razzia ordering, 123/10/40, the `git diff 89cc73d -- editorial/events.yaml` shape, every line of theme-tags.txt, and 128 events and 8 songs at Környék.
- [X] T060 Do the rest of the browser walk-through in [quickstart.md](quickstart.md) step 4, in Chromium on the release build:
  - the home page at 360 × 800 and 1280 px, and the six featured links with Back;
  - themes: Tarcsai „A teljes idővonalon” at a saved Ház scope, source criticism and zoom, music loading;
  - navigation at 320, 360, 768, 940, 941 and 1280 px, including the consent notice, keyboard and 200% zoom;
  - no JavaScript.
- [X] T061 Run every gate from [quickstart.md](quickstart.md) step 2: `corepack pnpm test`, `corepack pnpm check`, `corepack pnpm build:draft && corepack pnpm test:site`, `corepack pnpm build:release && corepack pnpm test:site` and `corepack pnpm lighthouse`. All must pass, with the TBT warning from T055 as the only allowed exception.
- [X] T062 Write specs/017-homepage-theme-timelines/report.md as listed in [quickstart.md](quickstart.md) step 5:
  - Lighthouse values for the four URLs;
  - the brotli size of each page's HTML;
  - the JS total;
  - any TBT deviation and the fixes tried;
  - the [research R17](research.md#r17-copy-the-plan-does-not-supply) copy for the owner to confirm.
- [X] T063 Report to the owner and wait. Commit (Conventional Commits, as bartlbalazs@gmail.com) and publish with `corepack pnpm site:publish` only when the owner asks.

---

## Dependencies & execution order

### Phase dependencies

- **Setup (Phase 1)**: none. T001 must run before any source file changes.
- **Foundational (Phase 2)**: needs Phase 1. Blocks every story.
- **US2 (Phase 3)**: needs Phase 2.
- **US1 (Phase 4)**: needs US2, because the old chronology must exist at `/idovonal/` before `/` is replaced.
- **US4 (Phase 5)**: needs US2 and US1. It must ship in the same release as the move.
- **US3 (Phase 6)**: needs Phase 2 and US2 (it adds the subnav to `/idovonal/`). The home page's theme links resolve only after it.
- **US5 (Phase 7)**: needs US3 for the parent marker on theme pages. Its header and footer changes can start after US2.
- **US6 (Phase 8)**: needs Phase 2 only (the Lakók id is T004).
- **Polish (Phase 9)**: needs every story.

### Order of user stories

```text
Setup → Foundational → US2 → US1 → US4 → US3 → US5
                                 └──────── US6 (any time after Foundational)
```

### Within each story

Components before pages, then pages before tests, then the checkpoint run. Tasks in tests/site/output.test.ts touch the same file and run one at a time.

## Parallel opportunities

- **Phase 2**: T003, T004 and T008 together. After T005, T006 and T007 run one after another, because both touch the event data. T011, T012 and T013 together after T010.
- **US2**: T016, T019, T022 and T023 alongside T015.
- **US1**: T027 and T030 alongside T026.
- **US3**: T037, T038, T039 and T043 together, before T040 and T041.
- **US6**: T052 can run in parallel with any phase after Foundational.
- **Polish**: T056 and T057 together.

### Parallel example: User Story 3

```text
Task: "Create src/components/ThemeHeader.astro"
Task: "Create src/components/ThemeFooter.astro"
Task: "Create src/components/TimelineSubnav.astro and its styles"
Task: "Theme-page styles in src/styles/timeline.css"
```

## Implementation strategy

### MVP (Phases 1–5)

1. Record the baseline (Phase 1) before touching code.
2. Build and validate the theme data (Phase 2).
3. Move the chronology to `/idovonal/` (US2), then replace the home page (US1), then add old-link forwarding (US4).
4. Do not publish the MVP alone. The home page links to theme pages that come in US3, so the release is the full feature.

### Incremental delivery

- Each phase ends in a checkpoint with passing tests, so the work can pause between phases without a broken build.
- From Phase 6 on, `test:site` including the fragment check is green after every phase.
- Polish adds the performance pass, docs, the walk-through and the report before any commit or publish.
