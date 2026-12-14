# Contract: pages, navigation and cards

## Routes (14 content pages)

| Path | Source file | `h1` |
|---|---|---|
| `/` | `src/pages/index.astro` | house name (`hero.title` + `hero.titleAccent`) |
| `/idovonal/` | `src/pages/idovonal/index.astro` | Teljes idővonal |
| `/idovonal/<slug>/` × 6 | `src/pages/idovonal/[theme].astro` | theme `title` |
| `/idovonal/zene/` | `src/pages/idovonal/zene/index.astro` | Mit hallgatott Budapest? |
| `/epulet/`, `/epitok/`, `/lakok/`, `/nevado/` | unchanged | unchanged |
| `/impresszum/` | unchanged path | Impresszum |

Every page has its own `<title>` (≤ 60 chars), description (50–160 chars), canonical and one `h1`. The sitemap lists exactly these 14, without fragments. Copy not in plan v5: [research R17](../research.md#r17-copy-the-plan-does-not-supply).

## Global header and footer

- `D18` brand → `/`. Six links, in this order, from `src/lib/nav/pages.ts`: Idővonal `/idovonal/`, Épület, Építők, Lakók, Névadó, Impresszum.
- Below 940 px, the native `popover` Menü holds the six links. From 940 px they show as a row; if they don't fit, the menu button stays.
- The exact page has `aria-current="page"`. On `/idovonal/<slug>/` and `/idovonal/zene/`, Idovonal gets `class="is-parent"` (visual marker only).
- The footer has the same six links plus, in release builds, „Statisztika beállításai”. Its second line has no year range.

## Home page (`/`)

In DOM order inside `main`:

1. `section#kiemelt`, containing:
   - kicker (`hero.eyebrow`), `h1` house name;
   - kicker `opening.kicker`, `h2` `opening.title`, the teaser paragraph;
   - one prominent link `opening.linkLabel →` to the opening target's href;
   - a `p` with three quick links: Teljes idővonal `/idovonal/`, Témák `#temak`, Háttérírások `#irasok`;
   - `figure` façade: `Picture`, eager, `fetchpriority="high"`, with credit, licence and crop note;
   - `figure` plan detail: `Picture`, eager, uncropped, caption `opening.figureCaption`, alt naming the stamp.
2. `section#tovabbi-tortenetek` with `h2` „Még öt történet a házból” and an `ol` of 5 items. Each item is one `a` that wraps the date (`kicker`) and the title. No other link or paragraph.
3. `section#temak` with `h2` „Hét téma” and a list of 8 cards: the seven themes (title, teaser, derived count), then „Teljes idővonal” with the derived collection line. Each card is one link. One column, two from 940 px.
4. `section#irasok` with `h2` „Háttérírások” and a list of 4 links (page label + teaser).
5. `section` with `h2` „Források és kapcsolat”: the two plan paragraphs. „Írjon nekünk!” links to `/impresszum/`.

Not on `/`:
- scope slider;
- legend;
- music player;
- lightbox or print script;
- any `.event` element;
- `TimelineClosing`.

The `LegacyLinkForwarder` inline script is in `head`.

## Full timeline (`/idovonal/`)

Order:
1. Page header: kicker, `h1`, lead (`hero.arcNote`), collection line „N esemény és M dal”.
2. `TimelineSubnav`.
3. `TimelineEraNav`.
4. Legend (closed details `#jelmagyarazat` with a visible short line).
5. Current-view line (scope-dependent spans).
6. `ScopeSlider`.
7. The four eras exactly as today (`EraOpener`, `section.era-events`, cards).
8. `TimelineClosing`.
9. `MusicPlayer`.

The scripts are today's (scope, lightbox, print, player), plus `era-nav.ts`.

## Theme pages (`/idovonal/<slug>/`, `/idovonal/zene/`)

1. `ThemeHeader`: `header#tema-eleje` with kicker „Az idővonal témái”, `h1` title, one intro paragraph, and „Kapcsolódó írások” with 1–2 article links.
2. `TimelineSubnav` (current = this theme).
3. The selection: `ol.timeline`. Before the first card of each era there is an `h2` era label („1873–1913”), but only when 2 or more eras occur. Otherwise there is a visually hidden `h2`. Cards use `headingLevel={3}` and `fullTimelineHref="/idovonal/#<id>"`.
4. `ThemeFooter`: `h2` „További témák” with the two related themes (title + teaser), then the link „Teljes idővonal”.
5. The music page only: `MusicPlayer` (one per page).

Theme pages have:
- no scope slider, no legend and no `data-scope` attribute (all cards show);
- the lightbox and print script;
- statistics as on every page.

## Timeline subnav

```html
<nav class="subnav" aria-label="Az idővonal témái">
  <a class="subnav__home" href="/idovonal/">Teljes idővonal</a>   <!-- theme pages only -->
  <details class="subnav__switch">
    <summary><span>Építés</span> · Témaváltás</summary>
    <ol>
      <li><a href="/idovonal/">Teljes idővonal</a></li>
      <li><a href="/idovonal/epites/" aria-current="page">Építés</a></li>
      … Háború és 1944 · Bűnügyek · Sport és tudomány · Reklámok · Utca és közlekedés · Zene
    </ol>
  </details>
</nav>
```

- From 940 px the summary is hidden and the list shows as a wrapping row (`::details-content`). Older browsers keep the working disclosure.
- Every link is at least 44 × 44 px. Nothing overflows horizontally at 320 px.

## Era jump bar (`/idovonal/` only)

`<nav class="era-nav" aria-label="Korszakok">` with four links `#korszak-<id>` labelled „1873–1913” etc.

- From 940 px it is sticky under the header, and on that page the anchor scroll margin includes its height.
- `era-nav.ts` sets `aria-current="location"` on the era being read and nowhere else.
- A click is reported as `era_select` with statistics consent.

## Card additions (`TimelineEvent`, `MusicEntry`)

| Prop | Default | Effect |
|---|---|---|
| `headingLevel` | `4` | the title element is `h3` or `h4` |
| `fullTimelineHref` | unset | after the sources: `<p class="event__more"><a href="…">A teljes idővonalon<span class="visually-hidden"> – {title}</span></a> · <a href="#tema-eleje">A téma elejére</a></p>` |

On the full timeline neither prop is passed, and the markup stays as today.

## Existing pages

- Lakók: `<h3 id="petrovits-robert">Petrovits Róbert: húsz év távolságából</h3>`. No other change.
- Impresszum: after the `h1`, one `p` with the plan's text: „A Dembinszky utca 18. történetén keresztül szeretnék megmutatni egy darabot Budapest múltjából. Levéltári iratok, korabeli újságok, fényképek és visszaemlékezések segítségével kutatom, kik építették ezt az erzsébetvárosi bérházat, és kik éltek benne az évtizedek során.” Then the `dl` as today. Privacy wording as in [research R15](../research.md#r15-existing-pages-and-legal-text).
