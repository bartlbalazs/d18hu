# Research: Visual design from the graphic implementation guide

Each decision answers a question the spec or the constitution leaves open. Measurements were taken on 2026-12-14 against `7a837ff`.

## R1. Body font: Carlito from Fontsource

**Decision**: Swap `@fontsource/source-sans-3` 5.3.0 for `@fontsource/carlito` 5.3.1 (devDependency, exact version), and cut it with the existing `scripts/subset-fonts.sh`.

- Ship weights 400 and 700, with no italic. Today no body italic is loaded either, so `<em>` stays synthesised.
- Subset Carlito with `--no-hinting`, using the same Hungarian unicode ranges and OpenType features as today.

**Rationale**:

- Carlito is the font the guide names and the owner chose (Clarifications). The package is OFL-1.1.
- 5.3.1 was published on 2026-12-06, so it passes the 7-day `minimumReleaseAge` gate in `pnpm-workspace.yaml`.
- Hinting is most of Carlito's size. The Hungarian subset measured 27.0 KB hinted and 16.6 KB unhinted for weight 400. Evergreen browsers render unhinted outlines well.
- Measured sizes:

  | File | Size |
  |---|---|
  | `latin` subset, weight 400, unhinted | 16.6 KB |
  | `hu` supplement (Ő ő Ű ű), per weight | about 2.8 KB |
  | Expected total for Carlito | about 39 KB |

**Alternatives considered**:

- **Carlito from the system package** (`fonts-crosextra-carlito`): not reproducible on other machines and not pinned. Rejected.
- **Keeping the hinting**: about 61 KB for no visible gain on the target browsers. Rejected.

## R2. Display weight 400

**Decision**: Load Cormorant Garamond 400 normal and italic instead of 500. The faces still come from `@fontsource/cormorant-garamond` 5.3.0, so no new package is needed.

**Rationale**:

- Guide 7A names „Címek · 400 / dőlt”.
- The `latin` source files are 22.9 KB and 23.7 KB, about the same as the 500 files used today.
- Expected font total for the whole site: about 39 KB (Carlito) + 37 KB (Cormorant) ≈ 76 KB. That is under the 150 KB cap and 2 families, so Principle IV is met.

**Alternatives considered**: Keeping 500 would make every heading heavier than the guide's mock-up. Rejected.

## R3. Icons: the supplied pack, inlined through `src/lib/icons.ts`

**Decision**:

- Copy the currentColor variants (`svg/*.svg`) from `D18-ikonok-v5` into `src/icons/`. That is 23 files; `cursor.svg` is left out (FR-005).
- Add a short `src/icons/README.md` that records where the files come from.
- `src/lib/icons.ts` reads them with `import.meta.glob('../icons/*.svg', { query: '?raw', eager: true })` and passes them through the existing `decorative()` helper, so each icon is inline, hidden from assistive tech and sized by CSS.
- The pack replaces these Lucide icons:

  | Use | Pack icon |
  |---|---|
  | arrows | `arrow-right`, `arrow-left`, `arrow-up`, `arrow-down` |
  | external link | `arrow-up-right` |
  | close | `close` |
  | play | `play` |
  | zoom | `zoom-in` |
  | music | `zene` |
  | verified certainty | `verified` |

- The pack also adds `chevron-down`, `chevron-up`, `menu`, `plus`, `minus`, `selected`, the seven theme icons and `idovonal`.
- `lucide-static` stays for what the pack lacks:
  - the four scope markers (house, map pin, flag, earth);
  - the probable and hypothesis certainty marks;
  - pause.
- CSS sets their stroke to 1.5, the pack's control stroke, so the two sets read as one.

**Rationale**:

- Inline SVG is the existing pattern (`icons.ts`, `decorative()`), so the change stays consistent.
- It needs no extra request, never paints late, inherits `currentColor` and prints.
- Repeated icons compress to a few bytes each. Today `/idovonal/` already has 669 inline SVGs at 118.8 KB gzip.
- A sprite file would save raw bytes, but it adds a request, can render after the text, and is a second way of doing the same thing.

**Alternatives considered**:

- **`public/icons/d18-icons.svg` sprite with `<use>`**, as the pack's README suggests. Rejected for the reasons above. It is kept in mind if the measured gzip growth on `/idovonal/` exceeds 3 KB.
- **CSS `mask-image` icons**: break the colour inheritance in print, and Windows High Contrast drops them. Rejected.

## R4. Palette: guide values under the existing token names

**Decision**: In `src/styles/tokens.css`:

| Token | Old | New | Guide name |
|---|---|---|---|
| `--d18-paper` | #f5f1e8 | #f8f5ed | Papír |
| `--d18-paper-alt` | #eee6d9 | #f0ebdf | Kiemelés |
| `--d18-rule` | #d2c3b1 | #cfc4b2 | Elválasztó |
| `--d18-ink` | #292521 | #30271f | Címszöveg |
| `--d18-walnut` | #594535 | #64422f | Fő gomb |
| `--d18-accent` (new) | – | #904525 | Dátum |
| `--d18-walnut-dark` (new, hover) | – | #4e3324 | – |

The other tokens (`--d18-paper-deep`, `--d18-muted`, era colours) change only where a contrast check against the new paper fails. The footer band uses `--d18-ink` as its background and `--d18-paper` as its text colour.

**Rationale**: Guide 7A says to keep `--d18-paper-alt` and `--d18-rule`, and every component already reads the tokens. Computed contrast ratios:

| Colour | On paper `#f8f5ed` | On highlight `#f0ebdf` |
|---|---|---|
| `#904525` | 6.29:1 | 5.76:1 |
| `#64422f` | 8.16:1 | 7.47:1 |
| `#675d53` | 5.90:1 | 5.40:1 |

Paper text on the ink footer is 13.43:1, and on the button 8.16:1. All are AA for body text.

**Alternatives considered**: A parallel set of new tokens would leave two palettes in the code. Rejected.

## R5. Type scale

**Decision**: Use fluid `clamp()` values between the guide's phone and desktop sizes, at the 390 px and 1150 px content widths:

| Text | Phone | Desktop |
|---|---|---|
| Home H1 | 66 px | 107 px |
| Section titles | 32 px | 40 px |
| Body | 17/24 px | 19/28 px |

The body size uses a breakpoint, not a fluid value, so line length stays predictable. Kickers and counts use small capitals with letter spacing in `--d18-accent` („27 ESEMÉNY”, „LEVÉLTÁRI NYOMOZÁS”), as the guide draws them.

**Rationale**: This matches the guide at both reference widths and follows Principle III (`clamp()`, mobile-first).

## R6. Scale: inline in the header, the floating control stays

**Decision**:

- `ScopeSlider.astro` renders its range, tick labels and status in two places:
  - an inline block in the `/idovonal/` header, beside „JELENLEGI NÉZET”;
  - the existing popover panel with its floating button.
- `timeline-scope.ts` collects every `.scope__range` instead of the one inside `#ido-latomezo`. A change on any of them runs the existing `apply()` and `store()` once and sets the others' value and `aria-valuetext`.
- The two ranges need distinct labels: the inline one uses the visible „LÉPTÉK” label, the popover keeps its question.
- The floating button's visibility rule (`updateVisibility`) already shows it only while an era's events are on screen, which is below the header. So it stays out of the way while the inline scale is visible, as FR-016 allows.
- Without JS, both stay hidden, as today, and every event shows.
- Tick labels sit under each step. The current step is bold and in the accent colour, driven by `html[data-scope]` as today.

**Rationale**: This is the smallest change that meets the clarification. A single state source (`html[data-scope]`) and the one `apply()` path rule out the two controls drifting apart.

**Alternatives considered**: Moving the one range between the header and the popover with JS would cause focus loss and layout shift. Rejected.

## R7. Mobile menu: CSS state from the popover, no new script

**Decision**:

- The menu button holds two labels, „Menü” with the `menu` icon and „Bezárás” with the `close` icon. CSS shows one or the other with `.site-header:has(#fomenu:popover-open)`.
- The popover is positioned below the header (`top: var(--header-height)`), full width, so the D18 mark and the button stay visible and clickable (guide 6A).
- Rows are full-width links with an `arrow-right`. The current one gets an accent left border.
- Closing through the button, Esc or light dismiss is native popover behaviour. Focus returns to the invoker.
- `site-menu.ts` is unchanged, apart from checking that an in-page link still closes the menu.

**Rationale**: No JS is needed (Principle I), and `:has()` is supported by the target browsers. An old browser without `:has()` simply keeps the „Menü” label, and the menu still works.

## R8. Image viewer: PhotoSwipe UI registration

**Decision**: In `src/scripts/lightbox.ts`, use PhotoSwipe 5.4.4's own options and `uiRegister` API:

- `closeSVG` set to the label „Bezárás” plus the pack's `close` icon;
- `zoom: false`, replacing the default toggle with two registered buttons, `minus` and `plus`, that call `pswp.zoomTo()` one step down or up around the centre;
- a registered caption element that copies the opener's figure caption and credit, and its event date from the card. The figures already hold these.
- A dark background from `--d18-ink` at 0.96 opacity.

Focus returns to the opener through PhotoSwipe's default `returnFocus`.

**Rationale**: No new dependency, and it reuses the existing lazy-loaded core. Guide 6D says „Használd a meglévő képnézegetőt”.

**Alternatives considered**: A native `<dialog>` viewer would rewrite working code and lose pinch zoom. Rejected.

## R9. Home background-article images

**Decision**: Each card is rendered with `<Picture>` (AVIF/WebP plus JPEG, `srcset`, explicit size, `loading="lazy"`) from an image the article already uses:

| Card | Image |
|---|---|
| Épület | `src/assets/pages/epulet/04-homlokzat-1899.png` |
| Építők | `src/assets/facade5.png` |
| Lakók | `src/assets/pages/lakok/16-almasi-iza-portre-1900.png` |
| Névadó | `src/assets/pages/dembinszky-rodakowski.jpg` |

The images are cropped by CSS (`object-fit: cover`) to a single aspect ratio, 4:3 on desktop and 1:1 as a thumbnail on a phone. Each `alt` is empty, because the card's title names the link and the picture is decorative there.

**Rationale**: These match the four pictures in guide 3A, and Principle II's image rules are met. The cards sit below the fold, so they don't affect LCP.

## R10. Direct arrival frame

**Decision**: `.event:target` draws a 2 px `--d18-accent` frame around the date and title block (`.event__head`), with padding. It is CSS only, so it also works for in-page jumps and without JS. The scope script already makes the target visible and focuses the title.

**Rationale**: Guide 7C. `:target` is the native signal and needs no new state.

## R11. Wording changes and the impresszum's consent button

**Decision**:

- The home headings become „Hét téma, *egy ház*”, „Honnan tudjuk?” and „Őriz egy emléket?”.
- „Statisztika beállításai” becomes „Statisztikai beállítások” in both places it occurs: the footer button and the identical inline button on `/impresszum/`. Both open the same consent choice, and the impresszum sentence („bármelyik oldal alján”) points to the footer, so they must keep the same name.

**Rationale**: The clarification approved the guide's wording, and one control should have one name.

## R12. Verification approach

**Decision**:

- Extend `tests/site/output.test.ts` with assertions that hold the contracts in `contracts/`:
  - headings and labels;
  - one icon per theme cell;
  - no `aria-hidden` icon without visible text in links;
  - two scale ranges on `/idovonal/`, none on theme pages;
  - font files and `@font-face` names.
- Add `tests/unit/icons.test.ts`, covering:
  - every theme slug in `editorial/themes.yaml` plus `idovonal` has an icon;
  - every icon id used by the code exists;
  - every icon has `currentColor` and no fixed `width`/`height` after `decorative()`.
- Run the visual and interaction checks in a browser, using the scratch scripts from feature 017 (overflow, focus, consent, walk-through), extended for:
  - the menu label swap;
  - syncing the two scales;
  - the viewer's zoom buttons.
- The owner compares the screenshots side by side with the guide (SC-001). The screenshots go to `specs/018-visual-design-guide/screens/`.

**Rationale**: Markup contracts are testable in CI. Pixel likeness is the owner's judgement, so it gets screenshots, not brittle image diffs.
