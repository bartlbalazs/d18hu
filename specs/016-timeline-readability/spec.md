# Feature Specification: More readable timeline text

**Feature Branch**: `master` (direct)

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "frissíteni akarom az idővonal szövegét. már le van generálva az új szöveg és van a végzett munkáról egy handoff document. ezt vigyük végig a deploymentig"

**Source brief**: `handover.md` in this folder (Hungarian). It records the finished content work (steps 1–2) and lists the remaining steps 3–4: syncing code and tests with the new content, then running every quality gate. This feature adds the publishing step after them.

## Content already rewritten (steps 1–2)

The rewrite touches only `input/timeline.md` and `editorial/events.yaml`.

- **World events curated** (21 → 19 cards). Six removed: 1918 armistice, Stalingrad, Hiroshima and Nagasaki, NATO, Warsaw Pact, Martin Luther King's speech. Four added: the first public film screening in Paris (1895), the first modern Olympics in Athens (1896), the Beatles and the start of the beat era (1963–1964), the Prague Spring (1968).
- **Story and source criticism split on every era.** The visible card text tells the story in the historical present and keeps only the minimum needed to avoid a misreading. Method limits, negative results, document-type limits and identification arguments move into the closed „Forráskritika és pontosítások” section. Cards with that section: 24 → 103 (124 paragraphs).
- **Titles, dates and captions corrected**: Rintche Márton's date is a plain `1928. okt. 20.`, four titles are made more precise, and captions lose leftover English ("timeline") and repetitions.
- **Totals**: 173 events (was 175): 47 / 63 / 33 / 30 per era; 82 house, 46 area, 26 Hungary, 19 world.
- Because ids are built from the date and the first four words, 115 events have new ids.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read the timeline as a story (Priority: P1)

A visitor scrolls the home page and reads each card as a short story about people and events, in one consistent tense, without method notes breaking the flow. Where the evidence is weak, a short phrase still says so. A reader who wants the detail opens „Forráskritika és pontosítások” on the card.

**Why this priority**: This is the substance of the update.

**Independent Test**: Read a sample of rewritten cards in each era with the disclosure closed, then open it, and compare both with the previous version of the card.

**Acceptance Scenarios**:

1. **Given** any rewritten card, **When** it is read closed, **Then** it claims no stronger link to the house than the previous version did.
2. **Given** a card whose limits moved into the disclosure, **When** the disclosure is opened, **Then** every fact, date and source link from the previous version is still on the card.
3. **Given** the Rintche Márton card, **When** it is read, **Then** its date is `1928. okt. 20.` and the header discrepancy is explained in the disclosure.

---

### User Story 2 - See the curated world events (Priority: P2)

A visitor who moves the scope slider to Világ sees the 19 curated world cards, including the four new ones, and no longer sees the six removed ones.

**Why this priority**: It changes what the widest scope shows, but the house story stands without it.

**Independent Test**: Set the slider to each position and compare the visible card counts with the totals above.

**Acceptance Scenarios**:

1. **Given** the slider at Ház, Környék, Magyarország and Világ, **When** the counts are read, **Then** they are 82, 128, 154 and 173.
2. **Given** the slider at Világ, **When** the 1890s and 1960s are viewed, **Then** the Paris screening, the Athens Olympics, the Beatles and the Prague Spring appear in date order.

---

### User Story 3 - The live site shows the new text (Priority: P1)

The owner sees the new text on the public site, published only after every release check passes.

**Why this priority**: The user asked to take the change all the way to deployment.

**Independent Test**: Open the live home page after publishing and check the event count in the description and a few rewritten cards.

**Acceptance Scenarios**:

1. **Given** the release checks, **When** any fails, **Then** nothing is published.
2. **Given** a successful publish, **When** the live home page is opened, **Then** it shows the new text and the description says „173 esemény”.

---

### Edge Cases

- Re-keyed events: any page or test that names an old id must be updated. The build stops on an `events.yaml` entry whose id no longer exists.
- Links shared earlier to an old event anchor land at the top of the timeline instead of the card. No redirect exists for anchors, and previous content updates accepted this.
- The 103 disclosures add markup. The home page must still meet the performance budget.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The published timeline MUST be the rewritten content in `input/timeline.md` and `editorial/events.yaml`, unchanged except for fixes a failing check requires.
- **FR-002**: The home page description MUST state the actual number of events, derived from the data so it cannot go stale again, and stay within 50–160 characters.
- **FR-003**: Tests that name specific events MUST use their current ids, and no source or test file may refer to an id that no longer exists.
- **FR-004**: The unit tests, type check, draft build with site tests (HTML validation and internal link and fragment check) and release build MUST all pass with no errors.
- **FR-005**: The home page MUST still meet the constitution's performance budget, including the 100 KB compressed limit for the initial view.
- **FR-006**: The site MUST be published only through the existing publishing script, from a committed tree.
- **FR-007**: The README MUST be updated where it states anything the change makes untrue.

### Key Entities

- **Timeline event**: date, lane, certainty, visible story text, source-criticism paragraphs, sources, optional image, and an id derived from date and first four words.
- **Editorial entry**: per-event title and image details in `editorial/events.yaml`, keyed by event id.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The live home page shows 173 events, and its description says „173 esemény”.
- **SC-002**: Every one of the 169 events kept from the previous version has the same image, lane, certainty and source links as before.
- **SC-003**: All release checks pass with zero errors before publishing.
- **SC-004**: The home page's initial view stays within 100 KB compressed.

## Assumptions

- The content in the working tree is approved by the owner; this feature does not re-review the rewrite.
- Old event anchors are not redirected, as in earlier content updates.
- Changes go straight to `master`, as in earlier features, and are committed with the owner's personal git identity.
- `specs/015-source-criticism-disclosure/` is a historical record and is not updated.
