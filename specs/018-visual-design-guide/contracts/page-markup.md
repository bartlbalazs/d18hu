# Contract: page markup and labels

This contract covers the structure and visible labels that the site tests check after the restyle. Anything not listed here keeps the markup contract of feature 017 ([pages.md](../../017-homepage-theme-timelines/contracts/pages.md)).

## Every page

- The header brand is one link to `/` with the accessible name „Dembinszky utca 18. – kezdőlap”. It holds the mark „D18”, a divider and „Dembinszky utca 18.”.
- `nav[aria-label="Fő navigáció"]` contains the menu button and the six links.
  - The menu button contains two labels, „Menü” and „Bezárás”, with the `menu` and `close` icons. CSS shows exactly one of them.
  - At most one link has `aria-current="page"`. On theme pages, „Idővonal” has the `is-parent` class.
- The footer is one dark band containing the six links. In release builds it also has the button „Statisztikai beállítások” (`data-consent-settings`).
- No page contains the text „Statisztika beállításai”.

## `/`

| Part | Required |
|---|---|
| Hero | one H1 with the text „Dembinszky utca 18.”, where „utca 18.” is in an italic span. Then an H2 „Ki tervezte ezt a házat?”, one primary link to `/epulet/#mellinger` with `arrow-right`, and three quick links: `/idovonal/` with `arrow-right`, `/#temak` and `/#irasok` with `arrow-down`. |
| Image pair | the façade `<picture>` plus the plan-detail `<figure>`, whose caption is „Részlet a módosított alaprajzból”, and the two credits. |
| `#tovabbi-tortenetek` | H2 text „Még öt történet a házból”, with „a házból” in `<em>`. 5 rows, each one `<a>` holding the date, the title and `arrow-right`. |
| `#temak` | H2 text „Hét téma, egy ház”, with „egy ház” in `<em>`. A „Teljes idővonal” link to `/idovonal/`. 8 cells, each one `<a>`: 7 with `data-icon` equal to the theme slug and 1 with `idovonal`. The cell counts read „N esemény” or „8 dal”, and the last cell reads „1873–1968”. |
| `#irasok` | H2 „Háttérírások”. 4 links in the order Épület, Építők, Lakók, Névadó. Each has one `<img>` with `alt=""` and `loading="lazy"`, the title, `arrow-right` and the question. |
| Closing band | two H2s, „Honnan tudjuk?” and „Őriz egy emléket?”. The second contains „Írjon nekünk!” linking to the impresszum contact, with `arrow-up-right`. No H2 reads „Források és kapcsolat”. |

## `/idovonal/`

- The header contains:
  - the kicker „Dembinszky utca 18. · 1873–1968”;
  - the H1 „Teljes idővonal”;
  - the arc note;
  - the total „173 esemény és 8 dal”, computed from the data;
  - the era band `nav[aria-label="Korszakok"]` with 4 links;
  - the inline scale;
  - the current-view count;
  - `details#jelmagyarazat`.
- Exactly two `.scope__range` inputs: one in the header and one in the `#ido-latomezo` popover. Each has an accessible name.
- The `.scope-toggle` button is still present.
- `TimelineSubnav` comes before the H1 inside the framed header, with 8 links. The current one has `aria-current="page"`.

## Theme pages and `/idovonal/zene/`

- The framed header is `header#tema-eleje`. In order it contains the subnav, the kicker („Tematikus idővonal · N esemény” or „· 8 dal”), the H1, the intro and the related-article links, each with `arrow-right`.
- No `.scope__range` on the page.
- When the theme has two or more eras, each era label is an italic year span.
- `ThemeFooter` has the H2 „További témák”. It contains 2 links, each with its theme icon and `arrow-right`, then a link to `/idovonal/` with `arrow-left`.
- Music cards keep their anchors, the player hooks and the „A teljes idővonalon” link. The kicker reads „<year> · <credit>”, and the „Meghallgatom” button holds the `play` icon.

## Event cards (all timeline pages)

- Content, ids, anchors and links are unchanged.
- External source links end in `arrow-up-right`. Internal ones end in `arrow-right`.
- The evidence zoom control is a ≥ 44 px button showing `zoom-in`, with the existing accessible name.
- „Igazolt” uses `verified`.

## `/impresszum/`

- The first element after the H1 is the intro `<p>`. A rule separates it from „Üzemeltető”.
- The inline consent button reads „Statisztikai beállítások”.
- No horizontal overflow at 320 px.
