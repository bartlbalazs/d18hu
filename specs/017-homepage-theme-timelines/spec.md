# Feature Specification: Home page and themed timelines

**Feature Branch**: `master` (direct)

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: the owner's implementation plan „Dembinszky utca 18. · Nyitóoldal és tematikus idővonalak”, version 4, dated 2026-12-14 (Hungarian, pasted in full into `/speckit-specify`), superseded by version 5 of the same day (pasted into `/speckit-clarify`).

**Source brief**: the plan above, written against commit `89cc73d` (173 events, 8 songs, 4 background articles). It moves the full chronology from `/` to `/idovonal/`, makes `/` a home page that opens with the house's authorship question, adds six themed event selections and a music page, and keeps old links to the home page working. Version 5 adds the finished copy of all seven theme pages (intro, menu label, related articles, related themes) in its chapter 3 and the theme tags of every event and the song order in its chapter 8. Its Hungarian copy and tags are the approved content; this spec refers to them rather than repeating them.

## Clarifications

### Session 2026-12-14

- Q: Where do the theme texts and event tags come from? → A: From plan version 5, chapters 3 and 8. The two YAML files it mentions were not handed over; the same content is taken from the plan text. Checked against the data on 2026-12-14: all 173 keys match an event id exactly once, the order equals the timeline order, and the counts match the plan (see FR-023).
- Q: What happens if `/idovonal/` does not reach TBT ≤ 100 ms at release? → A: Try a targeted fix first (for example skip rendering off-screen cards, or run the scope script later). If it still misses 100 ms, release with the measured value recorded as a deviation, as in feature 015.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Start with the house's own mystery (Priority: P1)

A visitor, standing at the gate or at home, opens the site and sees the house's name, the question „Ki tervezte ezt a házat?”, a short account of the conflicting dates and Mellinger Artúr's stamp, the façade photo and the detail of the modified floor plan with the stamp. One prominent button takes them to the „Mellinger a tervlapon” section of the Épület article. Below come five short stories, the seven themes with a link to the full chronology, the four background articles and a short note on sources with an invitation to share memories.

**Why this priority**: This is the new entry point and the reason for the change.

**Independent Test**: Open `/` at 360 × 800 and at 1280 px and check the order of sections, the texts, both images and every link target.

**Acceptance Scenarios**:

1. **Given** the home page, **When** it loads, **Then** the main heading is the house's name, the investigation title is the next heading level, and the main button leads to `/epulet/#mellinger`.
2. **Given** the plan detail, **When** it is shown, **Then** the whole Mellinger stamp is visible, its description names the stamp at the bottom edge of the plan, and the caption reads „Részlet a módosított alaprajzból” with the photographer, licence and crop notice kept.
3. **Given** a 360 × 800 screen at default text size, **When** the page loads, **Then** the main button is visible without scrolling, followed by the three quick links (Teljes idővonal, Témák, Háttérírások).
4. **Given** the five stories, **When** any row is activated anywhere on its surface, **Then** it opens its own target from the plan's table, and the five targets differ.
5. **Given** the home page, **When** it is inspected, **Then** it has no image viewer, slideshow, music player or hidden copy of the chronology, and the year range is not in its subtitle or the footer.
6. **Given** „Írjon nekünk!”, **When** it is followed, **Then** it leads to the existing contact option on the Impresszum.

---

### User Story 2 - Read the full chronology at its new address (Priority: P1)

A visitor opens `/idovonal/` and finds the whole timeline as today: four eras with jump points, the four-step scope slider (default Környék), certainty labels, source criticism, image enlargement, the music cards with one player, and the closing text once at the very end. The page separates the size of the collection (173 events and 8 songs) from what the current view shows (128 events and 8 songs at Környék). At Ház the music cards are hidden.

**Why this priority**: The chronology is the core content and must not regress when it moves.

**Independent Test**: Compare `/idovonal/` with the current `/` for events, songs, order, scope counts and controls.

**Acceptance Scenarios**:

1. **Given** `/idovonal/`, **When** it loads, **Then** the jump bar shows the four eras, and only that bar changes its current-location marker while scrolling.
2. **Given** a link to `#jelmagyarazat`, **When** it is followed, **Then** the detailed legend opens.
3. **Given** the era headings, **When** their counts are read, **Then** they count events only and are derived from the data.
4. **Given** JavaScript is disabled, **When** the page loads, **Then** every event is shown and no control is left that does nothing.

---

### User Story 3 - Browse a themed selection (Priority: P2)

A visitor picks a theme from the home page or from the timeline's local menu („Az idővonal témái”, eight links starting with the full timeline). A theme page has its own title, an intro that adds something beyond the home-page teaser and one or two related articles. It lists its events in timeline order, with subtle year labels when the events span at least two eras, and no slider. Each card keeps its date, title, source, image, certainty label, source criticism and enlargement, and offers a way back to the start of the theme and to the same event on the full timeline. The page ends with two related themes and the full timeline. On mobile the local menu shows the current view and „Témaváltás” and opens a vertical list; the link back to the full timeline stays visible while it is closed.

**Why this priority**: Themes are new value but depend on Stories 1 and 2.

**Independent Test**: Open each of the six event themes and the music page, check order, counts, card features, the local menu at 360 px with and without JavaScript, and the „A teljes idővonalon” link.

**Acceptance Scenarios**:

1. **Given** the themes Építés és tulajdon, Háború és 1944, Bűnügyek és rejtélyek, Sport, autók és tudomány, Régi reklámok és mesterségek, Az utca és a közlekedés, **When** they are built, **Then** exactly six event-theme pages exist at the plan's addresses.
2. **Given** an event tagged with two themes (e.g. Tarcsai: Bűnügyek and Sport), **When** both pages and the full timeline are read, **Then** the card and its source criticism are the same in all three.
3. **Given** „A teljes idővonalon” on a theme card, **When** it is followed, **Then** the same event's title and first line are visible on the full timeline, even if the current scope would hide it.
4. **Given** the Bűnügyek és rejtélyek intro, **When** it is read, **Then** it says that a report of a disappearance does not by itself prove a crime.
5. **Given** `/idovonal/zene/`, **When** it loads, **Then** it shows all 8 songs in time order with one player that loads only after „Meghallgatom”, and each song links to its place on the full timeline.
6. **Given** a world or national event in a theme, **When** it is checked, **Then** it is needed to understand a specific house event in that theme (e.g. the Wright brothers before Tarcsai's experiments).

---

### User Story 4 - Old links keep working (Priority: P1)

Someone follows a link shared before the change, such as `/#1903-dec-17-a-wright-testverek-vegrehajtjak`. They land on the same event on `/idovonal/`, with the scope widened just enough to show it, the heading in view below the sticky header, and focus on it. Back returns them to where they came from without a loop.

**Why this priority**: Shared links to events are the main way people point others at the site; breaking them loses readers.

**Independent Test**: Open each input in the plan's link table in a fresh tab and with Back, with and without stored scope preferences.

**Acceptance Scenarios**:

1. **Given** `/`, `/#kiemelt`, `/#temak`, `/#irasok` or `/#tartalom`, **When** opened, **Then** the home page stays and shows that part.
2. **Given** `/#ismeretlen` or `/#%`, **When** opened, **Then** the home page stays with no error or redirect.
3. **Given** `/#korszak-1939-1945`, **When** opened, **Then** the visitor lands on `/idovonal/#korszak-1939-1945`, keeping any query string.
4. **Given** a hidden-by-default world event's old link, **When** opened, **Then** it is shown on `/idovonal/` at Világ scope.
5. **Given** `/#zene-1968-amikor-en-meg-kissrac-voltam`, **When** opened, **Then** the Illés card is visible at least at Környék scope and nothing plays by itself.
6. **Given** a saved scope preference, **When** an old link widens the scope, **Then** the saved preference is not overwritten, and the visitor can narrow the scope again.
7. **Given** a reader using reduced motion, **When** they arrive, **Then** no smooth scrolling animation runs.

---

### User Story 5 - Navigate between pages (Priority: P2)

On every page the header shows D18 (to `/`) and six items: Idővonal, Épület, Építők, Lakók, Névadó, Impresszum. Wide screens show them in a row from about 940 px if they fit; narrower ones keep the native Menü. The current page is marked; on a theme page Idővonal shows as the parent section and the theme is marked in the local menu, with at most one current item per navigation. The footer repeats the links and, in release builds, the statistics settings. The skip link, visible focus and space under the header remain, and directly linked headings and cards clear the header.

**Why this priority**: Needed for the new pages to be reachable, but small.

**Independent Test**: Tab through the header on each of the 14 pages at 320, 768, 940, 941 and 1280 px.

**Acceptance Scenarios**:

1. **Given** any page, **When** its navigations are inspected, **Then** each marks at most one item as current.
2. **Given** a width from 320 to 1280 px, **When** the header and local menu are shown, **Then** there is no horizontal scrolling and every target is at least 44 × 44 CSS px.

---

### User Story 6 - Small changes to existing pages (Priority: P3)

The Lakók heading „Petrovits Róbert: húsz év távolságából” gets the stable anchor `petrovits-robert`, with the article text unchanged. The Impresszum opens with the author's two-sentence introduction directly under its heading and before „Üzemeltető”. Its privacy text now says that music plays on the full timeline and the music page, and that era jumps are in the timeline's own bar, and describes the statistics that actually run.

**Why this priority**: Required by Stories 1 and 4 and by accuracy of the legal text, but limited in scope.

**Independent Test**: Open `/lakok/#petrovits-robert` and the Impresszum and compare their text with the plan.

**Acceptance Scenarios**:

1. **Given** `/lakok/#petrovits-robert`, **When** opened, **Then** the Petrovits heading is in view and the article text is unchanged.
2. **Given** the Impresszum, **When** read, **Then** the introduction comes first and the rest keeps its order.

---

### Edge Cases

- An event belongs to no theme: it appears only on the full timeline.
- A theme has events from one era only: no year labels are shown.
- A theme has fewer than 12 events: allowed if the selection is strong. 12–35 is a guide, not a rule.
- A featured link points at an event in a theme that doesn't contain it, at a missing article anchor, or at a duplicate: the build stops.
- An editor fixes a featured title or teaser: the published address stays the same.
- Old event titles had `-cim` anchors: these are included in the list of moved targets.
- JavaScript is off: old home-page fragments cannot be forwarded, because the server never sees them. The always-visible „Teljes idővonal” link is the fallback.
- Images that load late must not shift the target heading after arrival.

## Requirements *(mandatory)*

### Functional Requirements

**Home page**

- **FR-001**: `/` MUST show, in order: the opening (house name, investigation title, teaser, main button, three quick links, façade and plan detail), the five stories, the themes with the full timeline link, the four background articles, and the sources note with the invitation. Text MUST follow the plan.
- **FR-002**: The opening's plan detail MUST be the Épület article's existing Mellinger-stamp image, shown with the whole stamp visible and drawn from the original image.
- **FR-003**: Each story row MUST be one link covering the whole row, with no preview paragraph, hidden list or repeated „Tovább”.
- **FR-004**: The themes block MUST show each theme's title and teaser, one column on mobile and two on wide screens. Theme counts, if shown, MUST be derived from the data.
- **FR-005**: The home page MUST NOT load the image viewer, music player or chronology scripts. Only the old-link handling MAY run there.

**Full chronology and themes**

- **FR-006**: `/idovonal/` MUST carry the full chronology with every current feature, including the default Környék scope and the closing text exactly once at the end.
- **FR-007**: The full timeline MUST show the collection size and the current view's size separately, both derived from the data. Era counts MUST count events only.
- **FR-008**: Exactly six event-theme pages and one music page MUST be built. Each MUST have a title, an intro, one or two related articles, two related themes and a link to the full timeline.
- **FR-009**: Theme pages MUST list events in full-timeline order without duplicates, with no scope slider, and with year labels only when at least two eras occur.
- **FR-010**: Cards on theme and music pages MUST keep all card features and offer a link to the same item on the full timeline and a way back to the top of the theme.
- **FR-011**: The timeline's local menu MUST appear on the full timeline and on all seven theme pages, with eight links in the plan's order, and MUST work without JavaScript.

**Old links**

- **FR-012**: A list of every target moving from `/` (events, songs, eras, chronology sections and their `-cim` anchors) MUST be recorded from the current build before the move.
- **FR-013**: On `/`, a fragment on that list MUST be forwarded to the same target on `/idovonal/`, same origin, keeping the query string, without adding a history entry. Any other fragment, including malformed encoding, MUST leave the home page as is.
- **FR-014**: Arriving at a target on `/idovonal/` MUST widen the scope only as far as needed (songs need at least Környék), MUST NOT overwrite a saved scope preference, and MUST bring the heading into view below the header with focus on it, respecting reduced motion.

**Navigation, data and existing pages**

- **FR-015**: The header MUST have D18 plus six items, with `/impresszum/` last, and the footer the same links. Themes MUST NOT be repeated in the global menu.
- **FR-016**: Theme membership, featured items and theme descriptions MUST be kept as editorial data, separate from event text, so each event's text, date, sources and certainty stay in one place. Addresses MUST be generated from the chosen target, not typed by the editor.
- **FR-017**: The build MUST stop on an empty or unknown theme, a repeated theme address, a missing article anchor, or a featured item whose target is not in the stated theme.
- **FR-018**: The Lakók Petrovits heading MUST get the anchor `petrovits-robert` without text changes.
- **FR-019**: The Impresszum MUST start with the author's introduction from the plan, and its privacy text MUST match where music and era jumps now are and what statistics run.
- **FR-020**: All 14 content pages MUST each have their own title, description, one main heading and self-referencing canonical address. The sitemap MUST list each once without fragments. Structured data linking events MUST point at `/idovonal/#<id>`.
- **FR-021**: The README MUST describe the new pages, the theme data and how to tag an event.
- **FR-022**: New prose MUST avoid the long dash.
- **FR-023**: Theme content MUST be taken from plan version 5: each theme's intro (shown as one paragraph under the title), menu label, related articles and two related themes from chapter 3, and each event's tag list from chapter 8. Only the tag field of event records changes; no other event data or order changes. With the starting content the six selections hold 27, 27, 12, 16, 35 and 26 events (Építés, Háború, Bűnügyek, Sport, Reklámok, Utca); 123 events have one tag, 10 have two and 40 have none. `zene` is never an event tag.

### Key Entities

- **Event theme**: one of six selections; address, title, short menu label, home-page teaser, intro, related articles, two related themes. Its event count is derived.
- **Navigation entry**: one of the eight local-menu links: the full timeline, the six event themes and music.
- **Featured item**: one of six home-page entries with a kicker, title, optional teaser, button label and image, and a target.
- **Target**: an event (with the theme it opens in), a song, or an article section (page plus anchor).
- **Background story**: one of four article teasers.
- **Moved-target list**: the recorded anchors that move from `/` to `/idovonal/`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 14 content pages are published, and the sitemap lists exactly these 14 addresses.
- **SC-002**: The full timeline shows 173 events and 8 songs, the Környék view 128 events and 8 songs, and the music page 8 songs, all derived from the data. The six theme pages show 27, 27, 12, 16, 35 and 26 cards, each in full-timeline order.
- **SC-003**: 100% of anchors on the moved-target list reach the same item on `/idovonal/` from an old home-page link, checked in a browser, including a hidden-by-default world event and a song.
- **SC-004**: All six home-page featured links lead to six different, existing targets, and every internal link in the built site resolves to exactly one anchor.
- **SC-005**: On both `/` and `/idovonal/`, the release build reaches Performance ≥ 95, Accessibility ≥ 95, SEO = 100, LCP ≤ 2.5 s, CLS ≤ 0.05, TBT ≤ 100 ms and total page weight ≤ 512 KB, measured with the same device profile and consent state. Compressed HTML size is reported separately. The only allowed exception is TBT on `/idovonal/`: if a targeted fix still leaves it above 100 ms, the measured value is recorded as a deviation and does not block release. All other thresholds stay hard on both pages.
- **SC-006**: At 320, 360, 768, 940, 941 and 1280 px no page scrolls horizontally, and every choice can be reached by keyboard and at 200% zoom, also with the consent notice open.
- **SC-007**: Unit tests, type check, draft build with site tests and release build all pass with zero errors.

## Assumptions

- The plan's Hungarian copy (home page, story titles, theme teasers, background teasers, sources note, Impresszum introduction) is approved as written.
- The plan's two YAML files are not needed as inputs: their content is fully in plan version 5. The one-off tag transfer is not kept as a site file; the editorial data is the only source afterwards.
- The music page counts as the seventh theme in navigation but is not an event theme. Songs are not tagged into event themes.
- Measured on 2026-12-14, today's home page, which becomes `/idovonal/`, reaches Performance 0.96–0.97, 295 KB total weight and CLS 0.001, but TBT is 104–160 ms, and it exceeds the 100 KB compressed initial-view line (feature 015 recorded this). The TBT and initial-view overage are handled as in SC-005: a targeted fix, then a recorded deviation if needed. Content is not dropped to meet them.
- Changes go straight to `master`, as in earlier features, and are published with the existing publishing script once all checks pass.
- Browsing by person is a separate, later feature.
