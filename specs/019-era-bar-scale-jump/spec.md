# Feature Specification: A still era bar and a scale that keeps the page in place

**Feature Branch**: `master` (direct)

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: „az idovonalon van két gond. az egyiket lásd a legújabb screenshoton. nem tetszik, hogy scrollozódik a korszakválasztó, mert nem illik a többi grafikai elemhez. másrészt pedig ugrál az oldal ha a léptékváltóból a fejlécbe beágyazottat használom”

## Clarifications

### Session 2026-12-15

- Q: How does the reader switch eras mid-page once the band no longer follows the scroll? → A: Each era opener gets a small „Korszakok ↑” link back to the era band (User Story 3, FR-007).

**Starting point**: the live site after feature 018 (commit `efc5f0e`), page `/idovonal/`.

- **The era bar follows the page.** From 940 px the band of four eras („1873–1913”, „1914–1938”, „1939–1945”, „1946–1968”) sticks under the site header while the reader scrolls. The screenshot of 2026-12-14 23:51 shows it stuck at 2709 px wide, and three things in it clash with the rest of the design:
  - the tinted band stops short of the window edges;
  - scrolled text shows in the strip between the header rule and the band;
  - the floating scale panel („Milyen messzire nézzünk a háztól?”) lies over the band's last cell, cutting „1946–1968” to „19”.

  No other element on the page follows the scroll except the site header and the scale panel.
- **The page jumps when the header scale is used.** The „Lépték” slider in the timeline header and the floating panel's slider share one setting. When the header slider moves, the page leaps far down the timeline instead of staying where it is. Measured on the local release build, starting at the top of the page:

  | Window | „A ház” | „Világ” | „Környék” |
  |---|---|---|---|
  | 1280 px | jumps 1458 px down | jumps 4393 px more | moves back 1016 px |
  | 390 px | jumps 1604 px down | jumps 3607 px more | moves back 880 px |

  After the first move the slider is far above the screen, so the reader can't make a second choice or see what changed. Clicking a label under the slider has the same effect.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The scale changes the view without moving the page (Priority: P1)

A reader at the top of `/idovonal/` reads the intro and tries the „Lépték” slider in the header: first „A ház”, then „Világ”. The slider stays under their pointer or finger, and the header around it does not move. The counts next to it update. When they scroll down, the timeline shows the events of the chosen scale.

**Why this priority**: The jump makes the header slider unusable. Every move throws the reader thousands of pixels away from the control they just touched.

**Independent Test**: Open `/idovonal/` at 1280 px and at 390 px. Move the header slider through all four steps by dragging, by keyboard and by clicking each label. After each move, check that the slider has not moved on screen.

**Acceptance Scenarios**:

1. **Given** the top of `/idovonal/`, **When** the reader sets the header slider to any step by pointer, touch, keyboard or label click, **Then** the slider stays at the same place on screen, within 2 px.
2. **Given** the reader has scrolled so that the header slider is partly or fully visible, **When** they change it, **Then** the slider and the header around it stay in place, within 2 px.
3. **Given** a reader deep in the timeline using the floating scale panel or the round scale button, **When** they change the scale, **Then** the event they were reading stays in view, as it does today.
4. **Given** a screen reader user, **When** they change the header slider, **Then** focus stays on the slider and the new count is announced once, as with the floating panel.

---

### User Story 2 - An era bar that stays in its place (Priority: P1)

A reader on a wide screen sees the four eras as a tinted band under the timeline header, as in guide 4B. When they scroll into the events, the band scrolls away with the header, like every other page element. Nothing in the reading area is covered by a half-transparent strip, and the floating scale panel never lies over era labels.

**Why this priority**: The sticky band is the visible flaw in the screenshot. It breaks the page's otherwise still, print-like look and collides with the scale panel.

**Independent Test**: Open `/idovonal/` at 1280 px, 1000 px and 390 px. Scroll from the top to the closing section and compare it with the screenshot. Then click each era cell.

**Acceptance Scenarios**:

1. **Given** a window 940 px or wider, **When** the reader scrolls past the era band, **Then** it leaves the screen with the content around it, and only the site header stays at the top.
2. **Given** any width, **When** the reader clicks an era cell, **Then** the page scrolls to that era's opener. The opener's title sits just below the site header and is not hidden by anything.
3. **Given** a reader anywhere on the timeline from 1100 px, **Then** the floating scale panel does not overlap any era cell, era opener or event text.
4. **Given** the era band at any width from 320 px to 1920 px, **Then** its tinted surface lines up with the other framed panels of the page (guide 4B), with no gap showing content behind or around it.

---

### User Story 3 - Moving between eras from inside the timeline (Priority: P2)

A reader halfway through 1914–1938 wants to jump to 1946–1968. The era bar is no longer on screen, so they need another quick way to switch eras without scrolling back by hand.

**Why this priority**: The sticky band used to do this. Once it stops following the scroll, the page needs a replacement, or that ability is lost.

**Independent Test**: At 1280 px and 390 px, scroll from the middle of the second era to the third era's opener, then reach the first era's opener in two actions.

**Acceptance Scenarios**:

1. **Given** a reader at any era opener, which they reach from the middle of an era by scrolling on to the next one, **When** they want another era, **Then** they reach its opener in two actions. First they follow the small „Korszakok ↑” link, which returns them to the era band. Then they pick the era there.
2. **Given** the „Korszakok ↑” link, **Then** it sits at every era opener, quiet beside the opener title. It is reachable by keyboard and at least 44 × 44 CSS px. After the jump, focus moves to the era band.
3. **Given** no JavaScript, **Then** the „Korszakok ↑” link still works as a plain in-page link.

---

### Edge Cases

- **Header slider partly scrolled under the site header**: the page still does not move when it is changed. The visible part stays where it was.
- **The scale step hides everything above the reader**: for example, „A ház” at the top of an era whose first events are world events. If the reader was at the header slider, the header stays put; the timeline below simply gets shorter.
- **Arrival by link**: a link to a hidden event still widens the scale and lands on the event, as feature 017 requires. Arrival must not be blocked by the no-jump rule.
- **Reduced motion**: era jumps stay instant when the reader asks for reduced motion.
- **No JavaScript**: the era band is a plain list of four links, and every event shows. There is no slider, as today.
- **Print**: the era band prints once, in place, as today.
- **Narrow screens (below 940 px)**: the band was never sticky. It keeps its 2 × 2 grid and gains nothing new except the „Korszakok ↑” links of User Story 3.
- **Theme pages**: they have no era band and no scale slider. Nothing changes there.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Changing the scale with the header slider, by any input method, MUST NOT scroll the page. The slider MUST stay within 2 px of its position on screen.
- **FR-002**: Changing the scale from the floating panel or the round button MUST keep the event being read in view, as now.
- **FR-003**: The era band on `/idovonal/` MUST stay in the page flow at every width and MUST NOT follow the scroll.
- **FR-004**: The era band MUST keep the look of guide 4B: four equal cells on a tinted surface (2 × 2 below 940 px), dividing rules, and the accent underline on the current era. Its surface MUST align with the page's other framed panels, with no gap above or beside it.
- **FR-005**: Era links and every other in-page link on `/idovonal/` MUST land with the target just below the site header. No gap MUST be left for a sticky band that no longer exists.
- **FR-006**: The floating scale panel MUST NOT cover the era band, an era opener or event text at any width from 1100 px.
- **FR-007**: Every era opener on `/idovonal/` MUST carry a „Korszakok ↑” link to the era band. With it, the reader reaches any era's opener from any other opener in two actions. The link MUST be a plain in-page link, at least 44 × 44 CSS px, and MUST not compete with the opener title.
- **FR-008**: The era band MUST still mark the current era with `aria-current="location"` whenever the band is on screen.
- **FR-009**: Screen reader users MUST hear the new count once after a header slider change, and focus MUST stay on the slider.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: At 390 px, 1000 px and 1280 px, the 12 changes of the header slider move the page by 0 px (within 2 px). Each change is one of 4 steps × 3 input methods: drag, keyboard and label click. Today they move it by up to 4393 px.
- **SC-002**: After scrolling 1000 px into the timeline at 1280 px, no part of the era band is on screen.
- **SC-003**: For each of the four era links, the opener title lands 0–24 px below the site header at 1280 px and 390 px.
- **SC-004**: At 1100, 1280 and 1920 px, sampled every 400 px of scroll through `/idovonal/`, the floating scale panel never overlaps an era cell, era opener or event.
- **SC-005**: From each era opener, the opener of every other era is reached in two actions at 1280 px and 390 px.
- **SC-006**: All existing automated checks still pass, including those for arriving at hidden events by link. No page shows horizontal scrolling at 320–1280 px.

## Assumptions

- **Scope**: only `/idovonal/` changes. Theme pages, the music page and the home page are out of scope.
- **The floating scale panel and the round button stay** as feature 018 decided. Only the header slider's effect on the page position changes, and the panel is kept clear of the era band.
- **The guide does not require a sticky band.** Guide 4B shows the band in its place under the header and says nothing about scrolling. Making it still follows the guide.
- **Current-era marking** stays as it is, set while scrolling. It matters when the reader scrolls back up to the band, or when the band is reached by keyboard.
- **The site header stays sticky.** The request is about the era band only.
