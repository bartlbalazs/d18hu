---

description: "Task list for feature 019: a still era bar and a scale that keeps the page in place"
---

# Tasks: A still era bar and a scale that keeps the page in place

**Input**: Design documents from `specs/019-era-bar-scale-jump/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/page-markup.md](contracts/page-markup.md), [quickstart.md](quickstart.md)

**Tests**: Included. The plan names site-test assertions for the contract, plus browser checks with the scratch puppeteer scripts. Each story first adds its assertions, and they fail until the story is done.

**Commands**: run every `pnpm` command as `corepack pnpm …` after `export PATH="$HOME/.nvm/versions/node/v22.23.2/bin:$PATH"`. The browser scripts live in the scratchpad `/tmp/claude-1000/s/192904997408/scratchpad/`. They load puppeteer through its `pptr-path` file and run against `dist` served on 127.0.0.1:4380 (background server task basqajge6). Rebuild `dist` before each browser check.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: the user story the task belongs to (US1–US3 in [spec.md](spec.md))

---

## Phase 1: Setup

**Purpose**: a reproducible baseline for the jump.

- [X] T001 Extend the scratch script `/tmp/claude-1000/s/192904997408/scratchpad/jump.mjs` to cover all three input methods of SC-001:
  - an `input` event on `.scope-inline .scope__range`;
  - focusing that range and pressing `ArrowLeft`/`ArrowRight`;
  - clicking each `.scope-inline [data-scope-step]` label.

  It runs at 390, 1000 and 1280 px from scroll positions 0 and 300. It prints the `scrollY` difference and the slider's on-screen top before and after each change, and exits non-zero if any difference is over 2 px. Run it against the current `dist` and keep the output as the „before” baseline. The jumps should be up to 4393 px.

---

## Phase 2: Foundational

None. The three stories touch separate code paths and share no new prerequisite.

---

## Phase 3: User Story 1 - The scale changes the view without moving the page (Priority: P1) 🎯 MVP

**Goal**: changing the header „Lépték” slider never scrolls the page. The floating panel still keeps the event being read in view.

**Independent Test**: T001's `jump.mjs` reports 0 ± 2 px for every change at 390, 1000 and 1280 px ([quickstart §2](quickstart.md#2-no-jump-from-the-header-slider-sc-001)). The floating panel check in [quickstart §3](quickstart.md#3-the-floating-panel-still-keeps-the-readers-place-fr-002) is unchanged.

- [X] T002 [US1] In `src/scripts/timeline-scope.ts`, make the scope change know where it came from ([R1](research.md#r1-why-the-page-jumps), [data-model.md](data-model.md#position-anchor)):
  - `apply(scope, { announce, origin })` takes an optional `origin: Element`.
  - `readingAnchor(origin?)` works as follows:
    - If `origin?.closest<HTMLElement>('.timeline-intro__scope')` is found, return that block and its current `getBoundingClientRect().top`.
    - Otherwise return the existing event anchor, unchanged.
  - `restore()` needs no change: a rendered anchor is scrolled back by its own top difference.
  - Pass `origin: range` from each range's `input` listener and `origin: tick` from the ticks' click listener.
  - `arrive()` keeps setting the scope directly, without `apply()`.
  - Update the header comment, which says the script „keeps the reader's place”: the header slider keeps itself still, and the floating panel keeps the event being read.
- [X] T003 [US1] Run `corepack pnpm check` and `corepack pnpm build:draft`, then T001's `jump.mjs`. **Expected**: every difference is 0 ± 2 px at all widths and by all three methods. Then repeat [quickstart §3](quickstart.md#3-the-floating-panel-still-keeps-the-readers-place-fr-002): change the floating panel's slider at 1280 px, and the round button's slider at 390 px, in the middle of 1914–1938. Confirm that the top event stays in view, and that the screen reader status line (`[data-scope-status]`) still updates once per change (FR-009).

**Checkpoint**: the header slider is usable. This can ship on its own.

---

## Phase 4: User Story 2 - An era bar that stays in its place (Priority: P1)

**Goal**: the era band scrolls away with the page at every width, era links land just below the site header, and the floating panel never covers the band.

**Independent Test**: [quickstart §4](quickstart.md#4-era-band-and-era-links-sc-002-sc-003) steps 1–2 and [quickstart §5](quickstart.md#5-floating-panel-never-overlaps-sc-004).

- [X] T004 [P] [US2] In `tests/site/output.test.ts`, in the `full timeline page` describe, add a test „keeps the era band in the page flow”. It reads the built CSS files in `dist/_astro/*.css`, as the existing CSS checks do if any (otherwise with `readdirSync`). It asserts that no rule whose selector is `.era-nav` sets `position: sticky` or `position: fixed`, and that the CSS no longer contains `--era-nav-height`. The test must fail before T005.
- [X] T005 [US2] In `src/styles/timeline.css`, in the era band section ([R2](research.md#r2-the-era-band-stops-following-the-scroll)):
  - Remove the `:root { --era-nav-height: 3.5rem; }` block and its comment.
  - Remove `position: sticky; top: var(--header-height); z-index: 9;` from `.era-nav` in the `@media (min-width: 940px)` block.
  - Remove the `html:has(.era-nav) [id] { scroll-margin-top: … }` override and its comment.
  - Keep `min-height: 3.5rem` on `.era-nav__list` from 940 px, where it used `var(--era-nav-height)`, so the band looks the same.
  - Change the section comment „From 940px it stays under the header while reading” to describe a still band.
  - Check with `grep -rn "era-nav-height" src` that nothing else uses the variable.
- [X] T006 [P] [US2] Update the comments that describe the sticky band:
  - in `src/components/TimelineEraNav.astro`, drop „From 940px the band sticks under the header”;
  - in the frontmatter comment of `src/pages/idovonal/index.astro`, say that the band sits between the two header parts, under the title block and above the scale, as guide 4B shows, and no longer „so it can stay under the site header”.
- [X] T007 [US2] Rebuild with `corepack pnpm build:draft` and run `corepack pnpm test:site`, where T004 must now pass. Then write the scratch script `/tmp/claude-1000/s/192904997408/scratchpad/eraband.mjs`, which checks:
  - **SC-002**: after `scrollTo(0, 1000)` at 1280 px, `.era-nav` has `getBoundingClientRect().bottom <= 0`.
  - **SC-003**: at 1280 and 390 px, after clicking each of the four era links and waiting 300 ms, the opener's top is 0–24 px below `--header-height`.
  - **SC-004**: at 1100, 1280 and 1920 px, step through the page by 400 px. Whenever `#ido-latomezo[data-visible="true"]`, its rect must not intersect `.era-nav`, any `.era-opener`, or any shown `.event__head`.

  Every check must pass. Also confirm that `era-nav.ts` still sets `aria-current="location"` on the right cell after each era click (FR-008).

**Checkpoint**: the screenshot's three flaws are gone. US1 and US2 together fix both reported problems.

---

## Phase 5: User Story 3 - Moving between eras from inside the timeline (Priority: P2)

**Goal**: every era opener has a quiet „Korszakok ↑” link back to the band, from where any era is one more click.

**Independent Test**: [quickstart §4](quickstart.md#4-era-band-and-era-links-sc-002-sc-003) step 3 (SC-005).

- [X] T008 [P] [US3] In `tests/site/output.test.ts`, in the `full timeline page` describe, follow [contracts/page-markup.md](contracts/page-markup.md):
  - Change the era bar regex in „has an era bar with the four eras…” to `/<nav class="era-nav" id="korszakok" tabindex="-1" aria-label="Korszakok">([\s\S]*?)<\/nav>/`.
  - Add a test „gives every era opener a link back to the era band”:
    - `id="korszakok"` occurs exactly once;
    - each of the four `<section class="era-opener …">` blocks contains exactly one `<a class="era-opener__back" href="#korszakok">`, with the text `Korszakok` and an `arrow-up` icon (`data-icon="arrow-up"`);
    - the decorative `<span aria-hidden="true">Dembinszky utca 18.</span>` is gone from the openers.

  These must fail before T009–T010.
- [X] T009 [P] [US3] In `src/components/TimelineEraNav.astro`, add `id="korszakok" tabindex="-1"` to the `<nav>`, between `class` and `aria-label` as in the contract. In the comment, say that the openers' „Korszakok ↑” links target it, and that `tabindex="-1"` lets fragment navigation move focus to it ([R3](research.md#r3-korszakok--at-each-era-opener)).
- [X] T010 [P] [US3] In `src/components/EraOpener.astro`, in `p.era-opener__top`, replace `<span aria-hidden="true">Dembinszky utca 18.</span>` with `<a class="era-opener__back" href="#korszakok">Korszakok <Fragment set:html={icon('arrow-up')} /></a>`. `icon` is already imported. Confirm that `arrow-up` exists in `src/icons/`.
- [X] T011 [US3] In `src/styles/timeline.css`, in the era opener section, give `.era-opener__back` the same look as `.era-opener__next`: inline-flex, centred, 0.4rem gap, `min-height: 44px`, 0.875rem, bold, 0.06em letter-spacing, uppercase, no underline. Share the rule by listing both selectors rather than copying it. Also add `min-width: 44px`, and an underline on hover as on other quiet links. The `.era-opener--3 a` colour rule already covers it, so check the contrast on era 3. Check at 320 px that the top row („Első fejezet” plus the link) fits on one line or wraps cleanly, with no overflow.
- [X] T012 [US3] Rebuild with `corepack pnpm build:draft` and run `corepack pnpm test:site`, where T008 must pass. Then extend `eraband.mjs` for SC-005: at 1280 and 390 px, from each opener, click `.era-opener__back` and check that the band's top is just below the header and `document.activeElement` is `#korszakok`. Press Tab and check that focus is on the first era link. Click another era and check that its opener lands as in SC-003. Also check with JavaScript disabled (`page.setJavaScriptEnabled(false)`) that the back link moves the band to the top.

**Checkpoint**: all three stories work on their own and together.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T013 [P] Update `README.md`:
  - lines 362–363 describe the era bar as „sticky from 940 px”; change them to describe a still band, plus the „Korszakok ↑” link at each era opener;
  - line 21 ("era bar that marks the era being read"): check that it still holds;
  - wherever the README describes the scope script keeping the reader's place, add that the header slider keeps itself still.
- [X] T014 Run the regression walk from [quickstart §6](quickstart.md#6-regression-walk) on a fresh `corepack pnpm build:release` served on 4380:
  - `overflow14.mjs`: no overflow at 320–1280 px;
  - `walk-4380.mjs`: old-link arrivals still land on hidden events;
  - `tabwalk.mjs`: focus rings, and targets of at least 44 px;
  - `print.mjs`: the band once, in place;
  - a 2709 × 1400 screenshot scrolled 2500 px into `/idovonal/`, compared with the owner's screenshot `~/Pictures/Screenshots/Screenshot From 2026-12-14 23-51-26.png`. No band, no strip, and the panel is clear.

  Re-run `jump.mjs` and `eraband.mjs` on the release build.
- [X] T015 Run the full gate:
  - `corepack pnpm test`
  - `corepack pnpm check`
  - `corepack pnpm build:draft && corepack pnpm test:site`
  - `corepack pnpm build:release && corepack pnpm test:site`
  - `CHROME_PATH=/snap/bin/chromium corepack pnpm lighthouse`

  All must pass, with Lighthouse scores like those of feature 018. TBT on `/idovonal/` is known to be noisy around 100 ms (see `specs/018-visual-design-guide/report.md`); rerun before calling a regression. Write the results into a short `specs/019-era-bar-scale-jump/report.md`:
  - the before and after jump numbers;
  - the `eraband.mjs` results;
  - the test counts;
  - the Lighthouse table.

---

## Dependencies & Execution Order

- **T001** runs first: it records the baseline that US1 is judged against.
- **US1 (T002–T003)** depends only on T001.
- **US2 (T004–T007)** does not depend on US1. It changes CSS and comments only.
- **US3 (T008–T012)** depends on US2's T005. The back link relies on the band no longer being sticky and on the site-wide scroll margin, so SC-005's landing check needs T005 first. Its markup tasks can be written in parallel with US2.
- **Polish (T013–T015)** runs after the stories it covers.

### Parallel Opportunities

- **T002** (`timeline-scope.ts`) can run in parallel with T004–T006 (tests, CSS, comments).
- **T004, T006, T008, T009, T010** touch different files or different describes, so they can run in parallel. T004 and T008 both edit `tests/site/output.test.ts`, so make them one after the other if one person does both.
- **T013** (README) can be written any time after the decisions, in parallel with the browser checks.

## Parallel Example: User Story 3

```text
T008 tests/site/output.test.ts   (new assertions)
T009 src/components/TimelineEraNav.astro   (id, tabindex)
T010 src/components/EraOpener.astro        (back link)
→ then T011 (CSS), then T012 (build and browser check)
```

## Implementation Strategy

1. **MVP**: T001–T003. The header slider stops jumping, which is the problem that blocks use.
2. **Then US2**: T004–T007. Both reported problems are fixed.
3. **Then US3**: T008–T012. The ability to jump between eras mid-page, lost with the sticky band, comes back.
4. **Then polish**: T013–T015 gives a releasable state. Commit and deploy only when the owner asks.
