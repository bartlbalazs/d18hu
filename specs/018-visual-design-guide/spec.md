# Feature Specification: Visual design from the graphic implementation guide

**Feature Branch**: `master` (direct)

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: „az új feature-ök bevezetése után nem néz ki jól az oldal. grafikai guide: /home/bartlbalazs/Downloads/D18-grafikai-implementacios-kezikonyv-v5.png, ehhez a segédletek: /home/bartlbalazs/Downloads/D18-ikonok-v5”

**Source brief**:

- The guide is „Grafikai implementációs kézikönyv”, plan version 5, dated 2026-12-14. It is one 3840 × 12528 px image in seven chapters, and its numbered notes (1A–7C) give the rules. Measurements are in CSS pixels.
- The icon pack „D18-ikonok-v5” holds 24 line icons as SVG, an SVG sprite and PNG, with `icons.json` and a README:
  - 7 theme icons, 40 × 40;
  - a clock for the full timeline, 40 × 40;
  - controls, 24 × 24: arrows, chevrons, close, menu, play, plus, minus, selected, verified and zoom-in;
  - a cursor, which is for the guide only.
- The guide's mock-ups are the approved look. This spec names what has to change and refers to the guide for exact sizes, rather than repeating every pixel.

**Starting point**: the live site after feature 017 (commit `7a837ff`). Screenshots of 2026-12-14 show the new pages with little or no styling:

- On the home page, the five stories are plain text pairs with no arrows. The background articles run together: the name is glued to the question, there are no images, and the last item looks different. The theme cards are flat boxes with no icons.
- On the full timeline, the era bar and the theme menu are plain text rows. The scale slider is not visible in the header.
- On theme pages, the subnav and the related-article line have no visual weight.

## Clarifications

### Session 2026-12-14

- Q: Which body font? → A: Carlito (400/700), as the guide names it. It replaces Source Sans 3 (FR-003).
- Q: Guide wording or current wording for the themes panel, the closing band and the footer link? → A: The guide's wording: „Hét téma, egy ház”, „Honnan tudjuk?” / „Őriz egy emléket?” and „Statisztikai beállítások” (FR-009, FR-012, FR-014).
- Q: Where does the scale sit? → A: Inline in the timeline header, and the floating button stays for use while scrolling (FR-016).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A home page that looks finished (Priority: P1)

A visitor opens `/` on a phone or a desktop. They see the house's name in large display type, with „utca 18.” in brown italics. Below it is the investigation question with its short accent kicker, the account, one dark brown button with an arrow, and three small links with direction arrows. The façade photo has the floor-plan detail laid over its lower-left corner like a tilted paper print, with the caption written on it. Then come three framed panels:

- the five stories, each row with a date, a serif title and an arrow;
- the seven themes plus the full timeline as eight cells, each with its line icon, title, teaser, arrow and count;
- the four background articles as equal cards with a picture.

The page closes with a two-column „Honnan tudjuk?” and „Őriz egy emléket?” band and a dark footer.

**Why this priority**: The home page is the entry point, and it is where the gap between plan and result is most visible.

**Independent Test**: Open `/` at 1280 px and at 390 px. Compare it with guide chapters 01–03 section by section, then follow every link.

**Acceptance Scenarios**:

1. **Given** a 1280 px window, **When** `/` loads, **Then**:
   - the content is 1150 px wide;
   - the text column sits left and the façade right;
   - the plan detail overlaps the façade's lower-left corner, with the stamp and signature whole;
   - the two photo credits sit under the images, right-aligned (guide 1A–1C).
2. **Given** a 390 px window, **When** `/` loads, **Then**:
   - the order is kicker, name, question, text, button, then three links;
   - the image pair follows, then the stories;
   - the button is fully visible at 360 × 800 with the default font size (guide 1D).
3. **Given** the stories panel, **When** the visitor points at or tabs to any row, **Then** the whole row (date, title and arrow) is one link with a visible focus ring. On a phone, the date sits above the title and the title wraps instead of being cut (guide 2A, 2B).
4. **Given** the themes panel, **Then**:
   - each of the seven themes shows its own icon from the pack, its title, its teaser, an arrow and a count in small capitals („27 ESEMÉNY”, „8 DAL”);
   - the eighth cell, „Teljes idővonal”, uses the clock icon, a slightly darker background and „1873–1968” instead of a count;
   - a phone shows one column in the same order (guide 2C–2E).
5. **Given** the background articles panel, **Then**:
   - on desktop, four equal cards each show an image of the same aspect ratio, the title with an arrow and the question;
   - on a phone, each is a compact row with a small image left, title and question in the middle and an arrow right;
   - the whole card is one link, and all text is visible at 320 px and at 200 % zoom (guide 3A, 3C).

---

### User Story 2 - The full timeline header and theme switching (Priority: P1)

A reader opens `/idovonal/`. The header in guide chapter 04 has these parts:

- the kicker „DEMBINSZKY UTCA 18. · 1873–1968”;
- the title;
- „TELJES GYŰJTEMÉNY: 173 esemény és 8 dal” on the right;
- the four eras as equal cells of a tinted band, the current one underlined in the accent colour;
- the scale („LÉPTÉK”) with a label under every step and the current view count beside it („JELENLEGI NÉZET: 128 esemény és 8 dal”);
- the legend disclosure with a chevron and a one-line summary.

The theme menu is a row of tabs, and the current one is underlined in the accent colour. On a phone, the menu collapses to „<current> · Témaváltás” with a chevron. It opens into a list with an arrow on each row, and the current row has a check mark and an accent left border.

**Why this priority**: The full timeline is the site's main reading surface and the hub for every theme.

**Independent Test**: Open `/idovonal/` and `/idovonal/epites/` at 1280 px and 390 px. Open and close the theme switcher by keyboard and by touch, move the scale, and scroll through the eras.

**Acceptance Scenarios**:

1. **Given** `/idovonal/` on desktop, **Then** the main menu item „Idővonal” is underlined in the accent colour, and the subnav's „Teljes idővonal” tab is underlined the same way (guide 4A).
2. **Given** a reader scrolling into the 1914–1938 era, **Then** that era cell takes the underline and `aria-current="location"` (guide 4B).
3. **Given** the scale at Környék, **When** the reader moves it to Ház, **Then**:
   - the lower count reads „N esemény” without songs;
   - the upper total does not change;
   - the active step label is bold and in the accent colour (guide 4C).
4. **Given** a phone, **Then**:
   - the four eras show as a 2 × 2 grid;
   - the scale count moves to the right of the „LÉPTÉK” label;
   - the legend stays collapsible (guide 6B).
5. **Given** a theme page on a phone with the switcher closed, **Then** „← Teljes idővonal” is still visible. Opening the switcher needs no JavaScript, and every row is at least 44 × 44 px (guide 4D).

---

### User Story 3 - Theme pages, event cards and the music page (Priority: P2)

A reader opens a theme page. A framed header carries:

- the subnav tabs;
- the kicker „TEMATIKUS IDŐVONAL · 27 ESEMÉNY”;
- the title and the intro;
- „Kapcsolódó írások” followed by the article links, each with an arrow.

The events follow under an italic era label with a thin rule. Each event card keeps the existing content. Its labels („● A HÁZ | ✓ IGAZOLT”), its links and its controls use the pack's icons:

- an arrow after internal links and „A teljes idővonalon”;
- an up-right arrow after external sources;
- an up arrow after „A téma elejére”;
- a chevron on „Forráskritika és pontosítások”;
- a zoom button on images.

The page ends with „További témák”: two theme rows with their icons and arrows, then „← Teljes idővonal”. The music page shows each song on a tinted card with the note icon, a „ÉV · ELŐADÓ” kicker, the title, performer and recording lines, a „▷ Meghallgatom” primary button and „A teljes idővonalon →”.

**Why this priority**: These pages already work. This story makes them match the guide.

**Independent Test**: Open `/idovonal/epites/` and `/idovonal/zene/` at both widths and compare them with guide chapter 05.

**Acceptance Scenarios**:

1. **Given** a theme page, **Then** the title is followed by the intro and the related-article links, with no scale slider, and only eras with events are labelled (guide 5A).
2. **Given** an event with an image, **Then** the image keeps its zoom control as an icon button of at least 44 × 44 px, and the source links show the right icon for internal and external targets (guide 5B).
3. **Given** a reader who follows „A teljes idővonalon” and then goes back, **Then** focus returns to that link (guide 5C).
4. **Given** the music page, **When** the reader presses „Meghallgatom”, **Then** the external player loads only then. Arriving through a direct link does not start any music (guide 5D).
5. **Given** a phone, **Then** the two „További témák” rows stack (guide 5E), and an event card puts its date and labels above the title, with the image and sources after the text (guide 6C).

---

### User Story 4 - Site frame, menu, image viewer and impresszum (Priority: P2)

On every page, the reader sees the same frame:

- the header logo „D18 | DEMBINSZKY UTCA 18.” with a thin vertical divider;
- six menu links in one row on wide screens, with the current section underlined in the accent colour;
- a dark footer with the logo, the six links and, in release builds, „Statisztikai beállítások”.

On a phone, „Menü ☰” opens a full-width list. Each row has an arrow, and the current section has an accent left border. The button then reads „Bezárás ✕”, and closing returns focus to it. The image viewer opens on a dark surface with the date, „Bezárás ✕”, the caption with its credit, and zoom-out and zoom-in controls. The impresszum opens with its intro set as a larger lead paragraph, then a rule, then „Üzemeltető” and the existing details.

**Why this priority**: These are shared pieces that every page shows.

**Independent Test**: Visit all 14 pages at 390 px and 1280 px. Open and close the menu and the image viewer by keyboard, and compare with guide 3B, 3D and 6A–6D.

**Acceptance Scenarios**:

1. **Given** a phone, **When** the reader opens the menu, **Then** the button shows „Bezárás” with a close icon and the D18 logo stays visible. **When** they close it, focus returns to the button (guide 6A).
2. **Given** an open image viewer, **Then**:
   - the document can be zoomed in and out with the − and + buttons;
   - „Bezárás” closes the viewer;
   - closing returns focus to the image that opened it (guide 6D).
3. **Given** a release build, **Then** the footer shows „Statisztikai beállítások”, and the link opens the existing consent choice.
4. **Given** `/impresszum/`, **Then** the two-sentence intro sits directly under the H1 in a larger size, followed by a rule and „Üzemeltető” (guide 3D).

---

### User Story 5 - Consistent visual basics and interaction states (Priority: P3)

Everywhere on the site, the colours, type sizes, focus ring, button states and direct-arrival highlight follow guide chapter 07.

**Why this priority**: These shared basics make the other stories look consistent. Each one is small on its own.

**Independent Test**: Tab through `/`, `/idovonal/` and one article. Open `/#1903-dec-17-a-wright-testverek-vegrehajtjak` and check the outcome.

**Acceptance Scenarios**:

1. **Given** any focusable control, **When** it receives keyboard focus, **Then** it shows a 2 px accent outline 4 px from its edge (guide 7B).
2. **Given** the primary button, **When** the pointer is over it, **Then** it turns darker. It is about 49 px tall and keeps its arrow icon (guide 7B).
3. **Given** an old home link to a hidden event, **When** it forwards to `/idovonal/#<id>`, **Then**:
   - the scale moves to Világ;
   - the target card shows the direct-arrival frame, an accent border around its date and title;
   - the reader's saved scale preference is unchanged (guide 7C).
4. **Given** a reader who prefers reduced motion, **Then** no transition or smooth scroll animates.

---

### Edge Cases

- **Large text or 200 % zoom**: on the home page, the two hero images stack, and the tilted plan detail must not cover the façade credit or the text. Theme cells and story rows grow in height with their text rather than clipping it.
- **320 px wide**: no horizontal scrolling anywhere. This includes the theme tab row, the 2 × 2 era grid and the pre-existing impresszum e-mail line recorded as a follow-up in feature 017.
- **Width 940/941 px**: the header switches between the menu button and the one-row menu at the point where the six links fit, without overlapping the logo.
- **Without JavaScript**: the menu, the theme switcher, the legend and the source criticism all open as native disclosures. The full timeline shows every event and no dead controls. The scale shows in its no-script state.
- **Consent notice open**: every choice in the notice and every menu stays reachable by keyboard and is not hidden behind the notice.
- **Missing image** for a background article: the card keeps its layout and shows the title and question without a broken image box.
- **A theme with only one era** shows no era label, as feature 017 already does.
- **Print**: icons and tinted panels must not hide text, and the print layout stays readable.

## Requirements *(mandatory)*

### Functional Requirements

**Visual basics**

- **FR-001**: The site MUST use the guide's palette:

  | Role | Colour |
  |---|---|
  | Paper | #F8F5ED |
  | Highlight surface | #F0EBDF |
  | Divider | #CFC4B2 |
  | Title text | #30271F |
  | Date and accent | #904525 |
  | Primary button | #64422F |

  The existing named colour roles (paper-alt, rule) MUST carry these values, so every page changes together. All text and controls MUST still meet WCAG AA contrast.
- **FR-002**: Headings MUST use Cormorant Garamond, roman and italic (400 in the guide):
  - the home H1 at about 107 px on desktop and 66 px on a phone;
  - section titles at about 40 px and 32 px.
- **FR-003**: Body text MUST use Carlito at 400 and 700, replacing Source Sans 3 everywhere. It MUST be set at 19/28 px on desktop and 17/24 px on a phone. Text that is semi-bold today (600) becomes bold (700). The site MUST stay within its limit of two font families and 150 KB of fonts.
- **FR-004**: Every focusable element MUST show a 2 px accent outline 4 px from its edge. Every interactive target MUST be at least 44 × 44 CSS px. Animations MUST respect reduced motion.
- **FR-005**: The icons MUST come from the supplied pack, drawn as line icons that take the surrounding text colour:
  - theme icons at about 37 px on desktop and 34 px on a phone;
  - controls at 24 px.

  Icons next to text MUST be hidden from assistive technology. Icon-only buttons MUST carry a text label that names the action. The guide's cursor icon MUST NOT be used; the browser's own pointer stays.
- **FR-006**: Card heights MUST follow their text. No fixed heights may clip text at large font sizes.

**Site frame**

- **FR-007**: The header MUST show:
  - the „D18” mark, a thin vertical divider and „DEMBINSZKY UTCA 18.” in small capitals;
  - the six menu links in one row while they fit;
  - the current section underlined in the accent colour, which theme pages give to „Idővonal”.
- **FR-008**: On narrow screens, the menu button MUST read „Menü” with the menu icon. When open, it MUST read „Bezárás” with the close icon, show the six links as full-width rows with arrows and mark the current one with an accent left border. Closing MUST return focus to the button. It MUST work without JavaScript.
- **FR-009**: The footer MUST be a dark band with the D18 mark and the six links. Release builds MUST also show a „Statisztikai beállítások” link that opens the existing consent choice.

**Home page**

- **FR-010**: The home hero MUST follow guide 1A–1D:
  - the kicker „EGY ERZSÉBETVÁROSI BÉRHÁZ TÖRTÉNETE”;
  - the H1 „Dembinszky” with „utca 18.” in brown italics;
  - an accent kicker with a short rule before it;
  - the H2 question, the text and the single primary button with an arrow;
  - the three quick links with →, ↓ and ↓;
  - the façade photo, with the plan detail as a slightly tilted paper print overlapping its lower-left corner. The caption „Részlet a módosított alaprajzból” sits on the print, and the two credits sit under the images.
- **FR-011**: The five stories MUST sit in a framed panel titled „Még öt történet *a házból*”. Each row MUST be a single link holding the date in the accent colour, the title in serif type and an arrow.
- **FR-012**: The themes MUST sit in a highlight-surface panel with the heading „Hét téma, *egy ház*” and a „Teljes idővonal →” link on the right. The panel MUST be a 2 × 4 grid of the seven themes plus the full timeline cell, as US1 scenario 4 describes. Counts MUST come from the data.
- **FR-013**: The four background articles MUST be equal-weight cards in the same order at every width. Each card MUST be a single link with an image, a title with an arrow and the question. The images MUST be pictures the articles already use and MUST load lazily.
- **FR-014**: The page MUST close with a two-column band, „Honnan tudjuk?” with the sources text on the left and „Őriz egy emléket?” with the invitation on the right. It replaces the heading „Források és kapcsolat”. The invitation MUST end in „Írjon nekünk!” with an up-right arrow pointing to the impresszum contact. The detailed timeline closing stays only at the end of the full timeline.

**Full timeline and theme navigation**

- **FR-015**: The `/idovonal/` header MUST follow guide 4A–4C. It MUST show:
  - the kicker with the year span;
  - the title;
  - the fixed total, „TELJES GYŰJTEMÉNY”;
  - the four eras as equal cells of a tinted band, the current one underlined and marked with `aria-current="location"`;
  - the scale, with a label under each of the four steps and the current one bold and in the accent colour;
  - the live view count, „JELENLEGI NÉZET”;
  - the legend disclosure with its one-line summary.
- **FR-016**: The scale MUST sit inline in the `/idovonal/` header as FR-015 describes. The floating button at the bottom of the screen MUST stay, so the reader can change the scale while scrolling. Both controls MUST show the same step at all times, and a change in either MUST update the view, the counts and the saved preference once. The floating button MAY stay hidden while the inline scale is on screen.
- **FR-017**: The theme subnav MUST show eight tabs with the current one underlined in the accent colour. Rows may wrap on desktop. On a phone, it MUST collapse to „<current> · Témaváltás” with a chevron. Open, it MUST show rows with arrows, and the current row MUST have a check mark and an accent left border. On theme pages, „← Teljes idővonal” MUST stay visible while the switcher is closed.

**Theme pages, cards, music**

- **FR-018**: Theme pages MUST open in a framed header with the subnav, the kicker „TEMATIKUS IDŐVONAL · N ESEMÉNY” (or „N DAL” for music), the title, the intro and „Kapcsolódó írások” with links that end in arrows. Era labels MUST be italic year spans with a thin rule.
- **FR-019**: Event cards MUST keep their current content and behaviour. The scope and certainty labels, source links, „A teljes idővonalon”, „A téma elejére”, the source-criticism disclosure and the image zoom MUST use the pack's icons as US3 describes. The source-criticism body MUST sit on the highlight surface.
- **FR-020**: Music entries MUST show:
  - the note icon;
  - a kicker with the year and performer;
  - the title, then the performer and recording lines;
  - a primary „Meghallgatom” button with the play icon;
  - „A teljes idővonalon →”.

  The external player loads only when the button is pressed.
- **FR-021**: „További témák” MUST show the two related themes as rows with icon, title and arrow, followed by „← Teljes idővonal”. The rows MUST stack on a phone.

**Image viewer and impresszum**

- **FR-022**: The existing image viewer MUST use a dark surface with the event date, „Bezárás” with the close icon, the caption and its credit, and zoom-out and zoom-in buttons. Closing MUST return focus to the image that opened it.
- **FR-023**: The impresszum intro MUST be set as a lead paragraph, larger than the body text, followed by a rule and then „Üzemeltető”.

**Direct arrival**

- **FR-024**: An event reached directly through its fragment MUST show an accent frame around its date and title. The existing forwarding and scale widening MUST keep working.

**Unchanged**

- **FR-025**: The look MUST change but no content, URL, anchor, data, consent behaviour or analytics event may change, except for the three wording changes in FR-009, FR-012 and FR-014. Article bodies (Épület, Építők, Lakók, Névadó) take only the shared frame, colours and type. Their own layouts stay as they are.
- **FR-026**: The guide's green annotations, measurement lines and labels („1A”, „1150 px · tartalomszélesség”) are instructions only and MUST NOT appear on the site.

### Key Entities

- **Icon**: one line drawing from the pack, with an id (for example `epites`, `arrow-right`), a drawing size (40 or 24) and a role: theme, timeline or control. Each of the seven themes and the full timeline has exactly one icon.
- **Design token**: a named colour, type size or spacing value from guide chapter 07. Every page reads the same token.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On `/`, `/idovonal/`, `/idovonal/epites/`, `/idovonal/zene/` and `/impresszum/`, each numbered note of the guide (1A–7C) that applies to the page is met at 390 px and 1280 px. The owner checks this side by side with the guide.
- **SC-002**: No page scrolls horizontally at 320, 360, 768, 940, 941 or 1280 px. This includes `/impresszum/`, which overflows today.
- **SC-003**: Every interactive target on the five pages above is at least 44 × 44 CSS px, and every one shows the focus ring when reached by keyboard.
- **SC-004**: Every theme cell, story row, article card and subnav row is a single link. A screen reader announces each by its visible title, never by an icon name.
- **SC-005**: `/` and `/idovonal/` still meet the release thresholds of feature 017:
  - Performance ≥ 95, Accessibility ≥ 95, SEO = 100;
  - LCP ≤ 2.5 s, CLS ≤ 0.05, TBT ≤ 100 ms;
  - total page weight ≤ 512 KB.
- **SC-006**: The automated site checks of feature 017 all still pass:
  - 14 pages;
  - 173 events and 8 songs;
  - theme counts;
  - old-link forwarding;
  - HTML and link validation.
- **SC-007**: With JavaScript off, the menu, the theme switcher, the legend and the source criticism open, and the full timeline shows all events.

## Assumptions

- **Exact values**: the guide image is the reference for sizes and spacing that this spec does not restate. Where the guide and a measured value differ by a few pixels, the guide wins unless that would break a 44 px target or the no-overflow rule.
- **Colour roles**: the guide's colour values replace the current ones under the existing role names. Era panels and other colours not named in the guide are retuned only as far as contrast and harmony need.
- **Era openers**: the large era opener panels on the full timeline are not shown in the guide and stay as they are. On theme pages they stay absent, as decided in feature 017.
- **Arc note**: the arc note under the full timeline title is not drawn in guide chapter 04. It stays, set as a short lead under the title, because feature 017 approved its text.
- **Background article images**: each card uses an image its article already shows: Épület the 1899 plan, Építők a façade detail, Lakók a resident's portrait, Névadó the general's portrait, as in guide 3A. No new image assets are added.
- **Label marks**: the scope and certainty labels on event cards keep their current marker icons on the axis. The guide's dot-and-check line is the label style above the title.
- **Icon delivery**: the icons are served from the site itself. How they reach the page (inline or a shared file) is decided in the plan, within the constitution's budgets.
- **Scope of pages**: the article pages are not redesigned. They take the new header, footer, colours, type and focus style automatically.
