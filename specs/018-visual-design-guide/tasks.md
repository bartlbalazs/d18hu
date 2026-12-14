---

description: "Task list for feature 018: visual design from the graphic implementation guide"
---

# Tasks: Visual design from the graphic implementation guide

**Input**: Design documents from `specs/018-visual-design-guide/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: Included, because [research R12](research.md#r12-verification-approach) plans them. Each story first updates the site-test assertions for its part of [contracts/page-markup.md](contracts/page-markup.md); they fail until the story's markup is done.

**Reference**: the guide image is `/home/bartlbalazs/Downloads/D18-grafikai-implementacios-kezikonyv-v5.png`; its slices from the planning session are in the scratchpad `guide/p00–p07.png`. Notes such as „guide 2C” refer to its numbered annotations.

**Commands**: run every `pnpm` command as `corepack pnpm …` after `export PATH="$HOME/.nvm/versions/node/v22.23.2/bin:$PATH"` ([quickstart.md](quickstart.md)).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: the user story the task belongs to (US1–US5 in [spec.md](spec.md))

---

## Phase 1: Setup

**Purpose**: bring in the two new source assets: the Carlito font package and the icon pack.

- [X] T001 In `package.json` devDependencies, replace `"@fontsource/source-sans-3": "5.3.0"` with `"@fontsource/carlito": "5.3.1"` (exact version), then run `corepack pnpm install` so `pnpm-lock.yaml` is updated. Do not touch `minimumReleaseAge` in `pnpm-workspace.yaml`; 5.3.1 was published on 2026-12-06 and passes the 7-day gate ([R1](research.md#r1-body-font-carlito-from-fontsource)).
- [X] T002 [P] Copy the 23 files in `/home/bartlbalazs/Downloads/D18-ikonok-v5/svg/` except `cursor.svg` into the new folder `src/icons/`, keeping their file names as ids. Check that every file draws with `currentColor` and has the `viewBox` `0 0 40 40` (theme, timeline) or `0 0 24 24` (control), as [data-model.md](data-model.md#icon) requires. Add `src/icons/README.md`: source pack `D18-ikonok-v5`, the date 2026-12-14, the owner, that `cursor.svg` is left out on purpose, and how to replace a file.

---

## Phase 2: Foundational

**Purpose**: tokens, fonts, the icon helper and the shared primitives (button, kicker, focus ring, icon sizes) that every story uses.

**⚠️ CRITICAL**: no story can start before this phase is done.

- [X] T003 Update `scripts/subset-fonts.sh` ([R1](research.md#r1-body-font-carlito-from-fontsource), [R2](research.md#r2-display-weight-400)):
  - The faces become `cormorant-garamond:400-normal`, `cormorant-garamond:400-italic`, `carlito:400-normal` and `carlito:700-normal`.
  - Pass `--no-hinting` to `pyftsubset` for the Carlito faces only.
  - Copy `node_modules/@fontsource/carlito/LICENSE` to `src/fonts/LICENSE-carlito.txt` and delete `src/fonts/LICENSE-source-sans-3.txt`.
  - Run `corepack pnpm fonts:subset`. Expected: 8 `.woff2` files, about 76 KB in total.
- [X] T004 Rewrite the font and colour parts of `src/styles/tokens.css` to the values in [contracts/design-tokens.md](contracts/design-tokens.md):
  - `@font-face`: Cormorant Garamond 400 normal and italic, Carlito 400 and 700. Keep the current `unicode-range` split between the `latin` and `hu` files and `font-display: swap`.
  - `--font-text`: `'Carlito', 'Calibri'`, then the existing sans fallbacks.
  - Palette: new values for `--d18-paper`, `--d18-paper-alt`, `--d18-rule`, `--d18-ink` and `--d18-walnut`. New `--d18-accent: #904525` and `--d18-walnut-dark: #4e3324`. Check `--d18-paper-deep` and the era colours against the new paper and retune only the pairs that fall below AA.
  - New tokens: `--content-width: 1150px`, `--target-min: 44px`, `--icon-theme` (37 px, 34 px on a phone), `--icon-control: 24px`, `--step-hero` (`clamp()` from 66 px at 390 px to 107 px at 1150 px) and `--step-section` (32 px to 40 px).
  - Body text: 17 px / 24 px, and 19 px / 28 px from 940 px ([R5](research.md#r5-type-scale)).
- [X] T005 [P] In `src/layouts/Base.astro`, change the preloaded text font import from `source-sans-3-latin-400-normal.woff2` to `carlito-latin-400-normal.woff2`.
- [X] T006 Remove every `font-weight: 500` and `font-weight: 600` in `src/styles/*.css` and in the `<style>` blocks of `src/components/*.astro` and `src/pages/**/*.astro` (44 hits in the stylesheets today). Display-font rules become 400 and text-font rules become 700. Afterwards `grep -rn "font-weight: *\(500\|600\)" src` returns nothing ([contracts/design-tokens.md](contracts/design-tokens.md#type)).
- [X] T007 Rework `src/lib/icons.ts` ([R3](research.md#r3-icons-the-supplied-pack-inlined-through-srclibiconsts), [contracts/icons.md](contracts/icons.md)):
  - Load the pack with `import.meta.glob('../icons/*.svg', { query: '?raw', import: 'default', eager: true })`.
  - Export a typed `IconId` union of the 23 pack ids and an `icon(id: IconId): string` function. A missing id must fail type checking.
  - Make `decorative()` produce exactly `<svg class="icon" data-icon="<id>" viewBox="…" aria-hidden="true" focusable="false">…</svg>`, with no `width` or `height`, for both pack and Lucide sources.
  - Map the pack icons over the current Lucide ones: `arrow-down`, `arrow-up`, `close` (was X), `arrow-up-right` (was ExternalLink), `zene` (was Music), `play`, `zoom-in`, and `verified` for `CONFIDENCE_DISPLAY.verified`.
  - Keep Lucide only for the four `CATEGORY_DISPLAY` markers, `probable`, `hypothesis` and `pause`. Give them the `data-icon` ids `house`, `area`, `hungary`, `world`, `probable`, `hypothesis` and `pause`, and remove the Lucide imports that are no longer used.
  - Update the current callers to the new API: `src/components/EraOpener.astro`, `MusicPlayer.astro`, `MusicEntry.astro`, `EvidenceFigure.astro`, `TimelineEvent.astro` and `Legend.astro`.
- [X] T008 [P] Create `tests/unit/icons.test.ts` ([R12](research.md#r12-verification-approach)). It checks that:
  - every theme slug in `editorial/themes.yaml`, plus `idovonal`, has an icon;
  - every icon returned by `icon()` contains `currentColor`, `aria-hidden="true"`, `focusable="false"` and `data-icon`, and has no `width` or `height` attribute;
  - `cursor` is not an id.
- [X] T009 Add the shared primitives to `src/styles/base.css`:
  - a global `:focus-visible` ring: 2 px `--d18-accent` with a 4 px offset;
  - `.icon` sizing: `--icon-control` by default, and an `.icon--theme` modifier using `--icon-theme`;
  - a primary button class, about 49 px tall, `--d18-walnut` with `--d18-walnut-dark` on hover and active, paper text and a trailing icon;
  - a text link with a trailing icon that keeps a 44 px target;
  - a `.kicker` class: text font, 700, about 13 px, uppercase, 0.12 em letter spacing, `--d18-accent`;
  - a `prefers-reduced-motion: reduce` block that turns off transitions and smooth scrolling.

  Reuse the existing class names where an equivalent already exists (for example `home-button`) instead of adding a second one.
- [X] T010 Run `corepack pnpm test` and `corepack pnpm check`. Expected: 0 errors, and `tests/unit/icons.test.ts` passes.

**Checkpoint**: every page already shows the new fonts and colours; the stories can start.

---

## Phase 3: User Story 1 – A home page that looks finished (Priority: P1) 🎯 MVP

**Goal**: `/` matches guide chapters 01–03 and the closing band ([spec US1](spec.md#user-story-1---a-home-page-that-looks-finished-priority-p1), FR-010–FR-014).

**Independent Test**: open `/` at 1280 px and at 390 px, compare it with the guide section by section, and follow every link.

### Tests for User Story 1

- [X] T011 [US1] Update the `home page` describe in `tests/site/output.test.ts` to the `/` table in [contracts/page-markup.md](contracts/page-markup.md):
  - the hero H1 with its italic span, the H2, the primary link to `/epulet/#mellinger` with `data-icon="arrow-right"` and the three quick links with their icons;
  - the plan caption „Részlet a módosított alaprajzból”;
  - five story rows, each one `<a>` with `arrow-right`;
  - the heading „Hét téma, egy ház”, 8 theme cells (7 with `data-icon` equal to the slug and 1 with `idovonal`) and „1873–1968” on the last cell;
  - 4 article links in the order Épület, Építők, Lakók, Névadó, each with one `<img alt="" loading="lazy">`;
  - the H2s „Honnan tudjuk?” and „Őriz egy emléket?”, and no H2 „Források és kapcsolat”.

  Replace the old assertions on „Témák az idővonalból” and „Források és kapcsolat”.

### Implementation for User Story 1

- [X] T012 [US1] Restructure the hero in `src/pages/index.astro` (guide 1A–1D, FR-010):
  - kicker „Egy erzsébetvárosi bérház története” with the `.kicker` class;
  - H1 with the italic span;
  - the accent kicker of the investigation with a short rule before it, the H2 and the text;
  - the primary button with `icon('arrow-right')` instead of the text „→”;
  - three quick links: `/idovonal/` with `arrow-right`, `/#temak` and `/#irasok` with `arrow-down`;
  - the façade `<Picture>` and the plan detail in a `<figure>` with the caption on the print and the two credits after the images.

  On a phone, the DOM order must be kicker, name, question, text, button, the three links, then the image pair.
- [X] T013 [US1] Style the hero in `src/styles/home.css`:
  - content width `--content-width`;
  - from 940 px, the text column on the left and the façade on the right;
  - the plan detail as a slightly rotated paper print (light border, shadow) over the façade's lower-left corner, with the stamp and signature fully visible;
  - the credits right-aligned under the images;
  - the H1 at `--step-hero`.

  At 200 % zoom or with large text, the two images stack, and the print must never cover the credit or the text. At 360 × 800, the button is visible without scrolling.
- [X] T014 [US1] Turn `#tovabbi-tortenetek` in `src/pages/index.astro` and `src/styles/home.css` into a framed panel (guide 2A, 2B, FR-011):
  - the H2 „Még öt történet <em>a házból</em>”;
  - each row is one `<a>` holding the date in `--d18-accent`, the title in the display font and `icon('arrow-right')`, with a rule between rows;
  - on a phone, the date sits above the title and the title wraps.
- [X] T015 [P] [US1] Rework `src/components/ThemeCard.astro` (guide 2C–2E):
  - the card is one `<a>` holding the theme icon with the `.icon--theme` modifier (`icon(slug)`), the title, the teaser, `arrow-right` and the count as a kicker („27 esemény”, „8 dal”), counted from the data as today;
  - a full-timeline variant uses `icon('idovonal')`, `--d18-paper-deep` and „1873–1968” instead of a count.
- [X] T016 [US1] Turn `#temak` in `src/pages/index.astro` and `src/styles/home.css` into a `--d18-paper-alt` panel (FR-012):
  - the H2 „Hét téma, <em>egy ház</em>” with a „Teljes idővonal” link and `arrow-right` on the right;
  - a two-column grid of the seven theme cards plus the full-timeline cell, one column on a phone, in the same order;
  - card heights follow their text (FR-006).
- [X] T017 [US1] Turn `#irasok` in `src/pages/index.astro` and `src/styles/home.css` into four equal cards (guide 3A, 3C, FR-013, [R9](research.md#r9-home-background-article-images)):
  - each card is one `<a>` with a `<Picture>` (`alt=""`, `loading="lazy"`, explicit size), the title with `arrow-right` and the question;
  - the images are `src/assets/pages/epulet/04-homlokzat-1899.png`, `src/assets/facade5.png`, `src/assets/pages/lakok/16-almasi-iza-portre-1900.png` and `src/assets/pages/dembinszky-rodakowski.jpg`, cropped with `object-fit: cover` to 4:3 on desktop and 1:1 thumbnails on a phone;
  - on a phone, each card is a row: image left, title and question in the middle, arrow right;
  - if the image is missing, the card keeps its layout without a broken image box.
- [X] T018 [US1] Replace the „Források és kapcsolat” section of `src/pages/index.astro` with a two-column closing band, styled in `src/styles/home.css` (FR-014):
  - „Honnan tudjuk?” with the current sources paragraph on the left;
  - „Őriz egy emléket?” with the current invitation on the right;
  - „Írjon nekünk!” keeps its current link target and gains `icon('arrow-up-right')`;
  - one column on a phone.

  The text of both paragraphs is unchanged.
- [X] T019 [US1] Run `corepack pnpm build:draft && corepack pnpm test:site` until the `home page` describe passes. Then take screenshots of `/` at 1280 × 900, 390 × 844 and 360 × 800 with the scratch `shot.mjs`, and check for overflow at 320 px with `overflow.mjs`.

**Checkpoint**: the home page is done and can be released on its own.

---

## Phase 4: User Story 2 – The full timeline header and theme switching (Priority: P1)

**Goal**: the `/idovonal/` header and the theme subnav match guide chapter 04 and 6B (FR-015–FR-017).

**Independent Test**: open `/idovonal/` and `/idovonal/epites/` at 1280 px and 390 px. Open and close the theme switcher by keyboard and by touch, move both scales, and scroll through the eras.

### Tests for User Story 2

- [X] T020 [US2] Update the `full timeline page` and `timeline scope` describes in `tests/site/output.test.ts` to the `/idovonal/` part of [contracts/page-markup.md](contracts/page-markup.md):
  - the kicker, H1, arc note and total „173 esemény és 8 dal” in the header;
  - `nav[aria-label="Korszakok"]` with 4 links;
  - exactly two `.scope__range` inputs, one in the header and one in `#ido-latomezo`, each with its own accessible name;
  - `.scope-toggle` still present;
  - `details#jelmagyarazat` in the header;
  - the subnav before the H1 with 8 links and one `aria-current="page"`.

  Keep the existing popover assertions, and change the „one range” assumptions to two. The theme-page check that no `.scope__range` appears stays.

### Implementation for User Story 2

- [X] T021 [US2] Rebuild the header of `src/pages/idovonal/index.astro` as one framed panel (guide 4A–4C):
  - the subnav;
  - the kicker „Dembinszky utca 18. · 1873–1968”, the H1 and the arc note as a short lead;
  - top right, „Teljes gyűjtemény” with the total computed from the data;
  - the era band (`TimelineEraNav`);
  - a row with the inline scale („Lépték”) and the live view count („Jelenlegi nézet”), using the existing count element and its script hook;
  - the legend.
- [X] T022 [P] [US2] Style `src/components/TimelineEraNav.astro` in `src/styles/timeline.css`:
  - the four eras as equal cells of a `--d18-paper-alt` band;
  - the current cell (`aria-current="location"`, set by `src/scripts/era-nav.ts` as today) underlined in `--d18-accent`;
  - a 2 × 2 grid on a phone, with every cell at least 44 px tall.
- [X] T023 [US2] In `src/components/ScopeSlider.astro`, render the range, its four tick labels and its status twice ([R6](research.md#r6-scale-inline-in-the-header-the-floating-control-stays)):
  - an inline variant for the header with the visible label „Lépték”;
  - the existing `#ido-latomezo` popover with its question and the floating `.scope-toggle`.

  Every id is unique. The inline `<script>` that sets `html[data-scope]` is emitted once. Without JavaScript both stay hidden, as today. The current tick label is bold and in `--d18-accent`, driven by `html[data-scope]`.
- [X] T024 [US2] In `src/scripts/timeline-scope.ts`, collect every `.scope__range` instead of the one inside `#ido-latomezo` (line 16–17 today) ([data-model.md](data-model.md#scale-control-state)):
  - a change on any range runs the existing `apply()` and `store()` once;
  - afterwards, every range holds the index of `html[data-scope]` and the matching `aria-valuetext`;
  - a direct arrival still widens the scope without storing it;
  - `updateVisibility` keeps the floating button hidden while no era is on screen.
- [X] T025 [US2] Style the inline scale and the counts in `src/styles/timeline.css`: a `--d18-rule` track, a label under each step and the count beside the „Lépték” label on a phone (guide 6B). The thumb target must be at least 44 px.
- [X] T026 [P] [US2] In `src/components/Legend.astro`, give the summary `icon('chevron-down')`, swapped for `chevron-up` when `[open]`, and a one-line summary text. Keep the `#jelmagyarazat` behaviour (opening on direct arrival).
- [X] T027 [US2] Rework `src/components/TimelineSubnav.astro` and its styles in `src/styles/timeline.css` (guide 4D, FR-017):
  - on desktop, eight tabs that may wrap, the current one (`aria-current="page"`) underlined in `--d18-accent`;
  - on a phone, the native `details/summary` reads „<current> · Témaváltás” with a chevron;
  - when open, every row is a full-width link with `arrow-right` and at least 44 × 44 px; the current row shows `icon('selected')` and a `--d18-accent` left border;
  - on theme pages, „Teljes idővonal” with `arrow-left` stays visible while the switcher is closed;
  - no horizontal overflow at 320 px, and it works without JavaScript.
- [X] T028 [US2] Run `corepack pnpm build:draft && corepack pnpm test:site` until the updated describes pass. Then run quickstart browser checks 4 (scale) and 5 (theme switcher, also with JavaScript off) at 390 px and 1280 px.

**Checkpoint**: US1 and US2 together cover both P1 surfaces.

---

## Phase 5: User Story 3 – Theme pages, event cards and the music page (Priority: P2)

**Goal**: theme pages, event cards and music entries match guide chapter 05 and 6C (FR-018–FR-021).

**Independent Test**: open `/idovonal/epites/` and `/idovonal/zene/` at both widths and compare them with guide chapter 05.

### Tests for User Story 3

- [X] T029 [US3] Update the `theme pages`, `music layer` and `source-criticism disclosure` describes in `tests/site/output.test.ts` to the theme and event parts of [contracts/page-markup.md](contracts/page-markup.md):
  - `header#tema-eleje` holds, in order, the subnav, the kicker, the H1, the intro and the related links with `arrow-right`;
  - `ThemeFooter` has 2 links with their theme icons plus a link to `/idovonal/` with `arrow-left`;
  - music cards hold `data-icon="zene"` and `data-icon="play"`;
  - external source links end in `arrow-up-right` and internal ones in `arrow-right`;
  - „Igazolt” uses `verified`.

### Implementation for User Story 3

- [X] T030 [US3] Rework `src/components/ThemeHeader.astro` as the framed `header#tema-eleje` (guide 5A, FR-018):
  - the subnav, then the kicker „Tematikus idővonal · N esemény” (or „· 8 dal”);
  - the H1 and the intro;
  - „Kapcsolódó írások” with each article link ending in `icon('arrow-right')`.
- [X] T031 [P] [US3] In `src/components/ThemeSelection.astro` and `src/styles/timeline.css`, show the visible era labels as italic year spans followed by a thin `--d18-rule` line. Themes with one era keep the hidden heading, as today.
- [X] T032 [US3] Update `src/components/TimelineEvent.astro` and its styles in `src/styles/timeline.css` (guide 5B, 6C, FR-019):
  - the scope and certainty label line above the title in small capitals (`● A ház | ✓ Igazolt`), keeping the current marker icons on the axis;
  - external source links end in `icon('arrow-up-right')`, internal ones and „A teljes idővonalon” in `arrow-right`, and „A téma elejére” in `arrow-up`;
  - the „Forráskritika és pontosítások” summary gets a chevron, and its body sits on `--d18-paper-alt`;
  - on a phone, the date and labels come first, then the title, text, image and sources.

  Content, ids and anchors stay unchanged.
- [X] T033 [P] [US3] In `src/components/EvidenceFigure.astro`, make the zoom control an icon button of at least 44 × 44 px showing `icon('zoom-in')`, keeping its current accessible name.
- [X] T034 [US3] Rework `src/components/MusicEntry.astro` and its styles in `src/styles/timeline.css` as a `--d18-paper-alt` card (guide 5D, FR-020):
  - `icon('zene')`;
  - the kicker „<year> · <credit>”;
  - the title, then the performer and recording lines;
  - „Meghallgatom” as the primary button with `play`, and `pause` while playing as today;
  - „A teljes idővonalon” with `arrow-right`;
  - `icon('arrow-up-right')` in place of the text „↗”.

  Keep the anchors and the `data-music-*` player hooks. The external player still loads only on the button press.
- [X] T035 [P] [US3] In `src/components/MusicPlayer.astro`, replace the text „↗” after „YouTube” with `icon('arrow-up-right')` and check that the other icons come from the new `icon()` API.
- [X] T036 [US3] Rework `src/components/ThemeFooter.astro` and its styles in `src/styles/timeline.css` (guide 5E, FR-021):
  - the H2 „További témák”;
  - two rows, each one `<a>` with the theme icon, the title and `arrow-right`, side by side on desktop and stacked on a phone;
  - then „Teljes idővonal” with `arrow-left`.
- [X] T037 [US3] Run `corepack pnpm build:draft && corepack pnpm test:site` until the updated describes pass. In a browser, check guide 5C: follow „A teljes idővonalon” on a theme page, go back, and confirm that focus returns to the link. Then run quickstart browser check 8 (music).

**Checkpoint**: all timeline pages match the guide.

---

## Phase 6: User Story 4 – Site frame, menu, image viewer and impresszum (Priority: P2)

**Goal**: the header, mobile menu, footer, image viewer and impresszum match guide 3B, 3D and 6A–6D (FR-007–FR-009, FR-022, FR-023).

**Independent Test**: visit all 14 pages at 390 px and 1280 px. Open and close the menu and the image viewer by keyboard.

### Tests for User Story 4

- [X] T038 [US4] Update the `every page`, `site menu`, `statistics` and `impresszum page` describes in `tests/site/output.test.ts` to [contracts/page-markup.md](contracts/page-markup.md#every-page):
  - the brand link's accessible name;
  - the menu button holds both „Menü” and „Bezárás” with the `menu` and `close` icons;
  - at most one `aria-current="page"` per navigation;
  - the footer has the six links and, in release builds, the button „Statisztikai beállítások”;
  - no page contains „Statisztika beállításai”;
  - on `/impresszum/`, the first element after the H1 is the intro `<p>`, and the inline consent button reads „Statisztikai beállítások”.

### Implementation for User Story 4

- [X] T039 [US4] Rework `src/components/SiteHeader.astro` and the header styles in `src/styles/base.css` (guide 6A, FR-007):
  - the brand is one link to `/` holding „D18”, a thin vertical divider and „Dembinszky utca 18.” in small capitals;
  - the six links sit in one row from the breakpoint where they fit beside the brand (940/941 px today);
  - the current section is underlined in `--d18-accent`, and on theme pages the `is-parent` „Idővonal” is underlined too.
- [X] T040 [US4] Build the mobile menu in `src/components/SiteHeader.astro` and `src/styles/base.css` ([R7](research.md#r7-mobile-menu-css-state-from-the-popover-no-new-script), FR-008):
  - the button holds two labels, „Menü” with `icon('menu')` and „Bezárás” with `icon('close')`;
  - `.site-header:has(#fomenu:popover-open)` shows „Bezárás”, otherwise „Menü”;
  - the popover sits at `top: var(--header-height)`, full width, so the brand and the button stay visible and clickable;
  - each row is a full-width link with `arrow-right` and at least 44 px tall, and the current one has a `--d18-accent` left border.

  `src/scripts/site-menu.ts` stays unchanged, apart from checking that an in-page link still closes the menu.
- [X] T041 [P] [US4] Rework `src/components/SiteFooter.astro` and the footer styles in `src/styles/base.css` as one dark band (FR-009):
  - `--d18-ink` background with `--d18-paper` text;
  - the D18 mark and the six links;
  - in release builds, the consent button renamed to „Statisztikai beállítások”.

  Also rename the label in the comment at `src/styles/base.css` line 384.
- [X] T042 [P] [US4] In `src/pages/impresszum/index.astro` (guide 3D, FR-023, [R11](research.md#r11-wording-changes-and-the-impresszums-consent-button)):
  - set the intro as a lead paragraph, larger than the body text, followed by a `--d18-rule` line and then „Üzemeltető”;
  - rename the inline consent button (line 126 today) to „Statisztikai beállítások”;
  - fix the inherited 320 px overflow of the e-mail line, for example with `overflow-wrap: anywhere`.
- [X] T043 [US4] Extend `src/scripts/lightbox.ts` with PhotoSwipe 5.4.4's own options and `uiRegister` ([R8](research.md#r8-image-viewer-photoswipe-ui-registration), guide 6D, FR-022):
  - `closeSVG` holding the label „Bezárás” and the `close` icon;
  - `zoom: false`, plus two registered buttons with `minus` and `plus` that call `pswp.zoomTo()` one step down or up around the centre, each with an `aria-label`;
  - a registered caption element that copies the opener's caption, credit and event date;
  - a background of `--d18-ink` at 0.96 opacity, styled in `src/styles/timeline.css`.

  Focus returns to the opener through the default `returnFocus`.
- [X] T044 [US4] Run `corepack pnpm build:draft && corepack pnpm test:site` and `corepack pnpm build:release && corepack pnpm test:site` until the updated describes pass. Then run quickstart browser checks 3 (menu), 6 (viewer) and 9 (consent notice open).

**Checkpoint**: every page has the new frame.

---

## Phase 7: User Story 5 – Consistent visual basics and interaction states (Priority: P3)

**Goal**: focus, targets, button states, direct arrival, reduced motion and print follow guide chapter 07 everywhere.

**Independent Test**: tab through `/`, `/idovonal/` and one article. Open `/#1903-dec-17-a-wright-testverek-vegrehajtjak`.

- [X] T045 [US5] In `src/styles/timeline.css`, add the direct-arrival frame ([R10](research.md#r10-direct-arrival-frame), guide 7C, FR-024): `.event:target .event__head` gets a 2 px `--d18-accent` border with padding, and the target keeps a `scroll-margin-top` from `--header-height`.
- [X] T046 [US5] Check the print styles in `src/styles/base.css` and `src/styles/timeline.css`: tinted panels print without their background or with enough contrast, icons never hide text, and the dark footer prints as plain text.
- [X] T047 [US5] Run quickstart browser checks 2 (focus ring and 44 × 44 px on every stop of `/`, `/idovonal/` and `/idovonal/epites/`) and 7 (direct arrival: forwarded to `/idovonal/#…`, the scale at Világ, the accent frame shown, the saved preference unchanged). Also check with reduced motion on that nothing animates. Fix what fails in the stylesheet that owns the element.

**Checkpoint**: all five stories are done.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T048 [P] Update `README.md`:
  - the font section: Carlito 400/700 replacing Source Sans 3, Cormorant Garamond 400, `--no-hinting` and the 76 KB total;
  - the new `src/icons/` folder, how `icons.ts` inlines it and where Lucide is still used;
  - the design tokens in `src/styles/tokens.css`;
  - the label „Statisztikai beállítások” (line 432 today).
- [X] T049 Measure the gzip size of `dist/idovonal/index.html` in the release build against the 118.8 KB baseline. If it grows by more than 3 KB, switch the repeated icons to the sprite fallback in [R3](research.md#r3-icons-the-supplied-pack-inlined-through-srclibiconsts) and measure again. Also measure the gzip size of `/` and `/idovonal/epites/`, and the font total in `src/fonts/`.
- [X] T050 Run the full quickstart automated checks: `corepack pnpm test`, `corepack pnpm check`, `corepack pnpm build:draft && corepack pnpm test:site`, `corepack pnpm build:release && corepack pnpm test:site`, and `CHROME_PATH=/snap/bin/chromium corepack pnpm lighthouse`. `/` and `/idovonal/` must meet SC-005.
- [X] T051 Run quickstart browser check 1: no overflow on all 14 pages at 320, 360, 768, 940, 941 and 1280 px (SC-002).
- [X] T052 Take the owner-review screenshots listed in [quickstart.md](quickstart.md#owner-review) into `specs/018-visual-design-guide/screens/`. Write `specs/018-visual-design-guide/report.md` with the measurements from T049–T050 and every deliberate difference from the guide (SC-001).

---

## Dependencies & Execution Order

### Phase dependencies

- **Setup (Phase 1)**: no dependencies.
- **Foundational (Phase 2)**: needs T001 (for T003) and T002 (for T007, T008). It blocks every story.
- **US1–US5 (Phases 3–7)**: each needs only Phase 2. They touch some of the same files, so run them one after another in priority order unless the shared files below are coordinated.
- **Polish (Phase 8)**: needs every story it measures.

### Shared files between stories

- `tests/site/output.test.ts`: T011, T020, T029 and T038 edit different describes but the same file, so they run one at a time.
- `src/pages/index.astro` and `src/styles/home.css`: US1 only (T012–T018 run in order).
- `src/styles/timeline.css`: US2 (T022, T025, T027), US3 (T031, T032, T034, T036), US4 (T043) and US5 (T045).
- `src/styles/base.css`: Phase 2 (T009), US4 (T039–T041) and US5 (T046).
- US2 scenario 1 expects the accent underline on the main menu's „Idővonal”, which T039 (US4) draws. US2 is complete without it, apart from that one underline.

### Within each story

- The test task first, then the markup, then the styles, then the run and browser check that closes the story.

### Parallel opportunities

- T002 alongside T001.
- T005 and T008 alongside the other Phase 2 tasks.
- US1: T015 (`ThemeCard.astro`) alongside T012–T014.
- US2: T022 and T026 alongside T023–T024.
- US3: T031, T033 and T035 alongside T030 and T032.
- US4: T041 and T042 alongside T039–T040.
- Polish: T048 alongside T049–T052.

## Parallel Example: User Story 3

```text
Task: "T031 [US3] Era labels as italic year spans in src/components/ThemeSelection.astro"
Task: "T033 [US3] Zoom icon button in src/components/EvidenceFigure.astro"
Task: "T035 [US3] Icon updates in src/components/MusicPlayer.astro"
```

## Implementation Strategy

### MVP first (User Story 1)

1. Phase 1 and Phase 2: every page gets the new fonts, colours and icons.
2. Phase 3: the home page.
3. Stop and validate: T019, then a release build and Lighthouse on `/`.

### Incremental delivery

1. Foundation plus US1: the home page matches the guide.
2. Plus US2: the full timeline header and the theme switcher.
3. Plus US3: theme pages, event cards and music.
4. Plus US4: the frame, menu, viewer and impresszum.
5. Plus US5 and Polish: interaction states, measurements, screenshots and the report.

Each step leaves the site releasable. Commit or publish only when the owner asks.
