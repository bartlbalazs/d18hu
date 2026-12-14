# Research: Home page and themed timelines

Nothing in the Technical Context was left as NEEDS CLARIFICATION. The decisions below settle how to build what the spec and plan version 5 ask for. Copy that the plan does not supply is listed in [R17](#r17-copy-the-plan-does-not-supply).

## R1. Where the theme data lives

- **Decision**:
  - One new file, `editorial/themes.yaml`, with four parts:
    - `opening`: the investigation block;
    - `featured`: the five story rows;
    - `themes`: seven entries, in display order;
    - `articles`: four background teasers.
  - Event membership is an optional `themes` list on the event's entry in `editorial/events.yaml`.
  - Full format: [contracts/themes-data.md](contracts/themes-data.md).
- **Rationale**:
  - `events.yaml` already holds each event's editorial layer under its id.
  - The orphan check already fails the build on a key that no longer matches an event.
  - Theme copy is site-level text that changes on its own schedule, so it gets its own file.
- **Differences from the plan's sketch**:
  - The plan's first `featured` item is a different shape from the other five (it has a teaser, a button and an image), so it is stored as `opening`. Validation still treats all six as featured links (unique targets).
  - The plan calls the background teasers `stories`. They are named `articles` here, so they are not confused with the five story rows.
  - The plan's `documentImage: "5a.jpg"` becomes `figure: kep-5a`. This is the figure's existing id on the Épület page, so it resolves to the image already imported there and can be validated.
- **Alternatives considered**:
  - Tags in a separate `event-themes.yaml`. Rejected: it splits one event's editorial data across two files, and the plan calls the transfer file one-off.
  - Theme text in `site.yaml`. Rejected: that file is already long, and its schema is strict per section.

## R2. Copying the tags in

- **Decision**: A throwaway script, kept in the scratchpad and not committed, reads `specs/017-homepage-theme-timelines/theme-tags.txt`. It sets `themes` on the 133 tagged entries through the `yaml` Document API: `parseDocument`, then `setIn` with a flow sequence. Comments, key order and all other fields stay as they are. Untagged events get no field.
- **Checks before and after**:
  - All 173 keys exist once in `events.yaml`.
  - `git diff editorial/events.yaml` adds only `themes:` lines.
  - The built theme pages have 27/27/12/16/35/26 cards. The razzia card is directly followed by the soldiers' card on `/idovonal/haboru/`.
- **Rationale**: The spec forbids matching by title or position, and the ids were already verified (spec Clarifications). A string-level edit risks breaking folded scalars; the Document API doesn't.
- **Alternatives considered**:
  - Writing `themes: []` on the 40 untagged events, as the plan's transfer file does. Rejected: absence already means "full timeline only", and one way to say it is simpler to validate.

## R3. Routes and page composition

- **Decision**:
  - `src/pages/idovonal/index.astro` takes today's `index.astro` body unchanged, except that the hero becomes a short page header ([R17](#r17-copy-the-plan-does-not-supply)).
  - `src/pages/idovonal/[theme].astro` uses `getStaticPaths` to build the six event themes from the theme data.
  - `src/pages/idovonal/zene/index.astro` is a static route, so it never collides with the dynamic one.
  - Both theme page types share `ThemeHeader.astro` (kicker, h1, intro, related articles) and `ThemeFooter.astro` (two related themes, full timeline).
- **Card reuse**: `TimelineEvent` and `MusicEntry` get two optional props:
  - `headingLevel` (3 or 4, default 4);
  - `fullTimelineHref`. When it is set, the card ends with a line holding „A teljes idővonalon” and „A téma elejére”.
  - The full timeline passes neither, so its output stays byte-identical apart from moved URLs.
- **Rationale**: One card component keeps the source criticism, images, certainty and zoom identical on all three views (US3 scenario 2).

## R4. Heading levels and era labels on theme pages

- **Finding**: `html-validate:recommended` enforces `heading-level`, which forbids skipping levels. Cards currently use `h4` under `h2` era titles and `h3` section headings.
- **Decision**:
  - On theme and music pages the outline is: `h1` theme title, `h2` era label, `h3` card titles.
  - An era label (e.g. „1914–1938”) is shown only when the selection spans at least two eras. Otherwise a visually hidden `h2` „A válogatás eseményei” keeps the outline. All seven starting selections span at least three eras.
  - „További témák” is an `h2`.
- **Alternatives considered**: Turning the rule off. Rejected: the outline is part of Principle I.

## R5. The moved-anchor list and forwarding

- **Finding**: Today's `dist/index.html` has 389 ids:
  - 6 are shared with every page (`fomenu`, `menu-korszakok`, `menu-oldalak`, `tartalom`, `statisztika`, `statisztika-cim`);
  - `hero-title` disappears;
  - the remaining 382 move to `/idovonal/`: 181 cards, their 181 `-cim` titles and 20 page anchors (eras, chronology sections, legend, scope panel, closing).
- **Decision**:
  1. Before any code change, record every id of the current build in `baseline/home-anchors.txt` (FR-012).
  2. Ship `src/lib/legacy/moved-anchors.json` (contract: [legacy-links.md](contracts/legacy-links.md)). It is the moved ids minus any `x-cim` whose `x` is listed; the forwarder accepts `x-cim` by rule. That leaves about 200 entries, about 2.3 KB gzipped.
  3. `LegacyLinkForwarder.astro` puts one `is:inline` script, with the list passed through `define:vars`, in the head of `/` only. It runs before the body is parsed, so the home page never flashes. It also listens for `hashchange`.
  4. It decodes the fragment with `decodeURIComponent` inside `try`, and does nothing on failure (`/#%`). If the result is on the list, it calls `location.replace('/idovonal/' + location.search + location.hash)`. Same origin, query string kept, no history entry.
  5. Ids that will exist on the new home page (`kiemelt`, `tovabbi-tortenetek`, `temak`, `irasok`, `tartalom`) are never on the list. A site test asserts this, and that every listed id exists exactly once on `/idovonal/`.
- **Rationale**: The list is frozen, so links shared before the move keep working even if later edits re-key an event.
- **Testing**: A site test extracts the inline script from `dist/index.html` and runs it in `node:vm` with a stub `location` for every row of the plan's table. That way the shipped code is tested, with no TypeScript copy to keep in sync (compare the ScopeSlider mirror).
- **Alternatives considered**:
  - A bundled module script. Rejected: modules run after parsing, so the home page would show briefly.
  - Forwarding every fragment that isn't an id on `/`. Rejected: `/#ismeretlen` must stay.
  - A JSON file fetched on demand. Rejected: it delays the redirect by a request.

## R6. Arriving at a target on `/idovonal/`

- **Finding**: `revealLinkedEvent` in `timeline-scope.ts` already widens to `narrowestScopeFor(category)` (songs are `area`) and calls `scrollIntoView`. It also calls `store()`, which would overwrite a saved preference.
- **Decision**:
  - Widen without calling `store()`. Only a slider or tick input stores, so the visitor can narrow again and that choice is saved as before.
  - After scrolling, focus the card's title (`#<id>-cim`). If the target has no title, focus the target itself. A non-focusable element gets `tabindex="-1"`, and focus uses `preventScroll: true`.
  - This runs on load and on `hashchange` for any target inside the timeline (`.event`, era opener, section, legend).
  - Scrolling uses the default behaviour. `base.css` already turns smooth scrolling off under `prefers-reduced-motion`.
  - Anchors clear the header through the existing `[id] { scroll-margin-top }`. From 940 px the sticky era bar is added to it on `/idovonal/` ([R7](#r7-header-footer-and-era-bar)).
  - Card images already carry `width` and `height`, so late images don't move the target.
- **Alternatives considered**: Focusing the `li`. Rejected: a screen reader would then read the whole card, and the spec asks for the heading.

## R7. Header, footer and era bar

- **Decision**:
  - `src/lib/nav/pages.ts` is the single list of the global items: Idővonal `/idovonal/`, Épület, Építők, Lakók, Névadó, Impresszum. Header, footer and theme validation (`relatedPages`) read it.
  - The header shows six links. From 940 px they sit in a row, as the pages group does today; below that, the native Menü popover lists them. The era group and its heading leave the menu.
  - The exact page gets `aria-current="page"`. On a theme page, Idővonal gets a class for a visual parent marker and no `aria-current`, so each nav marks at most one item.
  - The footer shows the same six links, plus the statistics button in release builds. Its second line drops the year range ([R17](#r17-copy-the-plan-does-not-supply)).
  - The era jump bar (`TimelineEraNav`) on `/idovonal/` is a `nav` labelled „Korszakok” with four links. The era tracking code moves from `site-menu.ts` to `era-nav.ts`, which sets `aria-current="location"` on this bar only, using `currentEraIndex` unchanged.
  - The bar is sticky below the header from 940 px and static below that, so it costs no phone screen height.
- **Statistics**: `era_select` was sent for era links in the menu. It is now sent for links in the era bar: `ClickedLink.inMenu` becomes `inEraNav`. The Impresszum text follows ([R15](#r15-existing-pages-and-legal-text)).
- **Alternatives considered**: A sticky era bar on phones too. Rejected: two sticky bars on a 640 px tall screen leave too little reading space.

## R8. The local menu „Az idővonal témái”

- **Decision**: `TimelineSubnav` is `<nav aria-label="Az idővonal témái">` and contains:
  - On theme pages only, a link „Teljes idővonal” outside the disclosure, so it stays reachable while the list is closed.
  - A `<details class="subnav">` whose `<summary>` reads „<current view> · Témaváltás”.
  - Inside it, an `<ol>` of eight links: Teljes idővonal, then the seven themes by `shortLabel`. The current one has `aria-current="page"`.
- **Wide screens**: From 940 px the summary is hidden. `details::details-content { content-visibility: visible }` with `display: contents` shows the list as a wrapping row without JS. Browser support is Chrome 131, Safari 18.4 and Firefox 143, all inside the "last two versions" target. An older browser shows the closed, still working disclosure.
- **Other rules**:
  - Every link is at least 44 px tall. The list wraps and never scrolls sideways.
  - Zene is a normal list item, so it is always reachable in the open list.

## R9. Legend on `/idovonal/`

- **Decision**: `Legend.astro` becomes a `<section>` with one short visible line ([R17](#r17-copy-the-plan-does-not-supply)) and a `<details id="jelmagyarazat">`, whose summary is „Jelmagyarázat” and whose body is today's four groups.
  - `timeline-scope.ts` opens it when the hash targets it or anything inside it.
  - Without JS the reader opens it by hand.
- **Finding**: Browsers open a closed `details` on fragment navigation only when the target is inside it, not when it is the `details` itself.
- **Print**: `print-details.ts` gets the selector, as in 015.

## R10. Collection size versus current view

- **Decision**:
  - The `/idovonal/` header states the collection: „<N> esemény és <M> dal”, from `events.length` and `music.length`.
  - The scope panel's status line and a visible line above the first era show the view: „Most látható: <n> esemény és <M> dal”. Like today's era counts, it is pre-rendered as one span per scope, chosen by CSS from `html[data-scope]`. The song count is 0 at Ház.
  - Era counts stay events only (`scopeCounts(era.events)`), as today.
  - Without JS, `html` has no `data-scope`, so the Világ numbers show, which matches what is visible.
- **Rationale**: This reuses the CSS rule in `timeline.css` (`[data-scope-count]`) with no new script.

## R11. Home page images

- **Decision**:
  - The façade (`assets/facade4.png`) is `eager` with `fetchpriority="high"`; it is the LCP on desktop.
  - The Mellinger detail (`05a-mellinger-belyegzo.jpg`, 1499 × 647) is `eager` at normal priority, with no crop, so the whole stamp shows.
  - Both use `<Picture>` (AVIF/WebP, JPG fallback, `width`/`height`, `srcset`) inside a plain `figure`, not `EvidenceFigure`. The home page has no zoom link or viewer (FR-005); the article keeps the zoomable copy.
  - Caption „Részlet a módosított alaprajzból”, credit „Fotó: a szerző”. The alt text names the stamp at the bottom edge of the plan (taken from the article's alt).
  - The façade keeps its existing alt, credit, licence and crop note from `site.yaml`.
- **Layout**: From 940 px it is a two-column grid: text left, façade right, with the plan detail pulled over the façade's lower left corner by a negative margin. Below 940 px it is one column: text, button and quick links first, then the image pair. At large text sizes or below 360 px the pair stacks.
- **Measure**: At 360 × 800 the main button must be above the fold; the quickstart checks this.
- **Background articles**: The plan's section list says „Négy képes háttérírás”, but its `#irasok` section asks for four short links. They are text links; „képes” describes the illustrated articles themselves. Adding four more images would only add weight below the fold.

## R12. Styles

- **Decision**:
  - The new `src/styles/home.css` is imported only by `index.astro`. Astro inlines it per page.
  - `Base.astro` keeps its global imports, because the story pages need `.evidence` and the era tones from `timeline.css`.
  - The header row, subnav, era bar and theme-page rules go into `base.css` and `timeline.css`. They reuse `--d18-paper-alt` and `--d18-rule`.
- **Revisit if**: the home page misses a budget. Its HTML is expected at about 10 KB brotli, so 35 KB of raw inline CSS is acceptable.

## R13. Search metadata

- **Decision**:
  - Titles keep the existing „<Page> – Dembinszky utca 18.” pattern. That separator is a title convention, not prose (FR-022).
  - Theme pages use the theme title for the page title and the plain-text teaser as the description (all teasers are 75–120 characters).
  - Canonical and `og:url` come from `path` as today.
  - JSON-LD:
    - `/`: `WebSite`, `BreadcrumbList`, `ApartmentComplex` (its events point to `/idovonal/#<id>`).
    - `/idovonal/`: the same, plus `ImageObject` nodes for event and song images.
    - Theme pages: `WebSite`, a three-step `BreadcrumbList` (house › Teljes idővonal › theme) and `ImageObject` nodes for their own images, with the theme page's anchor.
  - The sitemap is built from the static paths plus the themes in the data, 14 URLs.
- **Alternatives considered**: `CollectionPage` nodes for themes. Rejected: they add nothing the breadcrumb doesn't already say.

## R14. Performance and the `/idovonal/` TBT

- **Finding**:
  - TBT on today's `/` was 104–160 ms (3 lhci runs each before and after 016), with Performance ≥ 0.95.
  - The page parses about 780 KB of HTML.
  - `timeline-scope.ts` and the era tracker both force a synchronous layout during startup: `getComputedStyle` and `getBoundingClientRect` across 181 cards, then the visibility check.
- **Decision**: First measure `/idovonal/` as built (no hero). Then apply targeted fixes in this order, measuring after each with 3 runs:
  1. Defer the first visibility update and era tracking to one `requestAnimationFrame`, after `load`, and read layout once.
  2. Set up `revealLinkedEvent` only when there is a hash.
  3. Add `content-visibility: auto` with `contain-intrinsic-size` to the `.timeline` lists of eras 2–4. Before keeping it, check anchor arrival, the scope reading anchor, find-in-page and CLS.
- **If still above 100 ms**: Record the median measured value in Complexity Tracking and `report.md`. Add an `assertMatrix` entry for `/idovonal/` in `lighthouserc.json` that warns on TBT instead of failing (clarification of 2026-12-14). All other assertions stay errors on every URL.
- **Lighthouse URLs added**:
  - `/idovonal/`;
  - `/idovonal/epites/`, a theme with many images;
  - `/idovonal/zene/`.

## R15. Existing pages and legal text

- **Decision**:
  - Lakók: add `id="petrovits-robert"` to the existing `h3` „Petrovits Róbert: húsz év távolságából”. No text change. `[id]` already gets the scroll margin.
  - Impresszum: the plan's two-sentence paragraph goes directly after `h1`, before the `dl`. Under „Mit mérünk”, „ha a menüben korszakot választ” becomes „ha a teljes idővonal korszaksávján korszakot választ”. „A nyitóoldal zenei bejegyzéseinél” becomes „A teljes idővonal és a zenei válogatás dalainál”, in both the statistics and the „Zenei felvételek” paragraph.
  - The consent notice's mention of the timeline slider stays true.
  - The home page's „Írjon nekünk!” links to `/impresszum/`, as `TimelineClosing` does. That page has no contact anchor, and its contact row is near the top.

## R16. Testing approach

- **Unit** (`tests/unit/themes.test.ts`): every build error in [data-model.md](data-model.md#validation), plus address generation for each target kind and theme item order. `statistics.test.ts` covers the era bar.
- **Site** (`tests/site/output.test.ts`):
  - Existing timeline tests move to `dist/idovonal/index.html`.
  - New tests:
    - 14 routes and the sitemap;
    - one `h1` per page;
    - header with six items and current markers;
    - subnav with 8 links in order;
    - each theme page's card ids equal the full timeline's ids filtered by tag, in order;
    - closing exactly once, on `/idovonal/` only;
    - `/` without a player, scope or lightbox script;
    - six distinct featured hrefs, each resolving;
    - the moved list (exists once on `/idovonal/`, absent from `/`);
    - the forwarder run in `vm`;
    - the Petrovits anchor;
    - the Impresszum intro first.
- **Content counts**: 27/27/12/16/35/26 and 173/128/8 are checked once in the quickstart against the starting data, not pinned in tests. Pinned counts would break on every later edit (SC-002: derived from the data).
- **Browser**: The quickstart walks the link table, Back, reduced motion, 360 × 800 and the widths in SC-006 in Chromium.

## R17. Copy the plan does not supply

These strings are needed but not in plan v5. They are written in the plan's voice and listed in `report.md` for the owner to confirm:

| Where | Proposed text |
|---|---|
| `/` `<title>` | Dembinszky utca 18. – egy erzsébetvárosi bérház története |
| `/` description | Ki tervezte a Dembinszky utca 18.-at? Levéltári iratok, lakók, régi hirdetések és fényképek egy erzsébetvárosi bérház múltjából. |
| `/idovonal/` `<title>` | Teljes idővonal, 1873–1968 – Dembinszky utca 18. |
| `/idovonal/` kicker, h1 | Dembinszky utca 18. · Teljes idővonal |
| `/idovonal/` description | today's home description, unchanged (with the derived count) |
| `/idovonal/` lead | today's `hero.arcNote`, unchanged |
| Legend short line | Az ikonok a történet léptékét és az állítások bizonyosságát jelzik. |
| Footer second line | Egy erzsébetvárosi bérház története |
| Theme kicker | Az idővonal témái |
| Card links | A teljes idővonalon · A téma elejére |
| Home section headings | Még öt történet a házból · Hét téma · Háttérírások · Források és kapcsolat (the plan's section names) |
