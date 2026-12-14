# Research: A still era bar and a scale that keeps the page in place

## R1. Why the page jumps

**Finding**: `apply()` in `src/scripts/timeline-scope.ts` keeps the reader's place with `readingAnchor()`. That function returns the first event whose bottom is below the site header, even when the event is far below the screen.

- When the header slider is used, the reader is at the top of the page, so the anchor is the first event of the timeline. That event sits more than a full screen lower, behind the first era opener.
- If the new scope hides that event, `restore()` takes the next shown event and scrolls it up to the header line. That move is the jump: 1458 px at 1280 px for „A ház”, measured with `jump.mjs`.
- If the event stays visible, nothing moves. This is why the jump depends on the step.

**Decision**: `apply()` learns which control the change came from.

- **The change comes from the header slider or its labels**, that is, an element inside `.timeline-intro__scope`. The anchor is that block. Its top is recorded before the change and restored after it. Nothing above it changes, so the scroll correction is 0 px. It still holds if a later layout change moves the block.
- **The change comes from the floating panel or the round button.** The anchor stays the event being read, as today (FR-002).

**Rationale**: It is the smallest change that matches FR-001 and FR-002 directly. The control the reader touched stays under their pointer.

**Alternatives considered**:

- *Anchor only events that are on screen, and skip the correction otherwise.* It would also fix the measured case, because a 100svh era opener always separates the header from the first event. But it depends on that layout, and it says nothing about what to keep still when the reader is at the header.
- *Let the browser's scroll anchoring do the work and drop `restore()`.* Chrome skips anchoring at scroll position 0, and Safari supports it only partly. The deep-timeline case (FR-002) would get worse.

## R2. The era band stops following the scroll

**Decision**: Remove the `position: sticky` block for `.era-nav` from 940 px in `src/styles/timeline.css`, together with the `--era-nav-height` variable and the `html:has(.era-nav) [id]` scroll-margin override. In-page targets then use the site-wide `[id] { scroll-margin-top: calc(var(--header-height) + 1rem) }` from `base.css` (FR-005).

**Rationale**:

- The band is static, so the strip of scrolled text between the header rule and the band disappears.
- The floating scale panel's overlap disappears too, with no new rule. `updateVisibility()` shows the panel only while an `.era-events` section covers its full height, and the band is never inside such a section (FR-006).
- The band keeps its markup, its cells and its accent underline, and `era-nav.ts` keeps marking the current era (FR-004, FR-008). `era-nav.ts` reads the opener's scroll margin, so the reading line follows the new margin automatically.

**Alternatives considered**: keeping the band sticky but filling the strip and pushing the panel down. The owner turned this down in the request („nem illik a többi grafikai elemhez”).

## R3. „Korszakok ↑” at each era opener

**Decision**:

- `TimelineEraNav.astro` gets `id="korszakok"` and `tabindex="-1"` on its `<nav>`.
- `EraOpener.astro` puts `<a class="era-opener__back" href="#korszakok">Korszakok ↑</a>` at the right end of its top row, with the pack's `arrow-up` icon. It replaces the decorative, `aria-hidden` „Dembinszky utca 18.” label that is there now.
- The link uses the existing quiet uppercase style of `.era-opener__next` and is at least 44 px high.

**Rationale**:

- **Position**: the top row sits right above the opener title, so the link is the first thing at each new era (spec US3). The bottom row already holds „01 / 04” and „Tovább az eseményekhez ↓”, and at 320 px a third item would not fit there.
- **The removed label**: it only repeated the house name and was hidden from screen readers, so nothing is lost.
- **Focus**: because of `tabindex="-1"`, fragment navigation focuses the band, which is the skip-link technique the site already uses. With JS, `arrive()` in `timeline-scope.ts` also focuses any hash target on `hashchange`. Either way, the next Tab reaches the first era link.
- **Statistics**: the link is outside `.era-nav`, so `statisticsEventFor` reports nothing for it. `era_select` still counts only picks in the band.

**Alternatives considered**:

- *A floating „Korszakok” button.* It brings back a following element, which the owner rejected.
- *A link at the end of each era's event list.* It is less visible, and the next opener comes right after anyway.

## R4. What does not change

The mobile layout below 940 px was never sticky, so it changes only by gaining the opener links. The same holds for no-JS (plain links, everything shown), print (the band in place), the theme pages (no band and no slider), and arrival at hidden events by link (`arrive()` is untouched).
