# Data Model: Home page and themed timelines

Editorial data (YAML) is validated at build time and assembled into the runtime objects below. File formats: [contracts/themes-data.md](contracts/themes-data.md).

## Identifiers

| Name | Values | Use |
|---|---|---|
| `EventThemeSlug` | `epites`, `haboru`, `bunugyek`, `sport-tudomany`, `reklamok`, `utca` | Event tags and `/idovonal/<slug>/` routes |
| `ThemeSlug` | the six above + `zene` | Theme entries, subnav, related themes |
| `ArticlePage` | `epulet`, `epitok`, `lakok`, `nevado` | Related articles, article targets, background teasers |

The slugs are constants in code, so a typo is a schema error. `zene` is a theme but never an event tag.

## Entities

### Event (extended)

`TimelineEvent` (from `assembleEvents`) gains `themes: EventThemeSlug[]`. The list is empty when the editorial entry has no `themes` field. Nothing else on the event changes.

### Theme

Built from one `themes` entry and the assembled data.

| Field | Source | Notes |
|---|---|---|
| `slug` | YAML | `ThemeSlug`, unique |
| `title` | YAML | page `h1`, home card title, page `<title>` |
| `shortLabel` | YAML | subnav label |
| `teaserHtml`, `teaserText` | YAML `teaser` (inline Markdown) | home card; `teaserText` is the meta description |
| `introHtml` | YAML `intro` (inline Markdown) | one paragraph under the `h1` |
| `relatedPages` | YAML | 1–2 `ArticlePage`, in display order |
| `relatedThemes` | YAML | exactly 2 other `ThemeSlug`, in display order |
| `href` | derived | `/idovonal/<slug>/` |
| `kind` | derived | `music` for `zene`, otherwise `events` |
| `items` | derived | events with this tag in full-timeline order, or all songs in year order |
| `eras` | derived | the era ids that occur in `items`, in order; labels show when there are 2 or more |
| `count` | derived | `items.length`, shown on the home card as „<n> esemény” or „<n> dal” |

### Navigation entry

The eight subnav links: „Teljes idővonal” (`/idovonal/`) followed by the seven themes in YAML order, each with `shortLabel` and `href`. The current entry is chosen by page path.

### Global page entry (`src/lib/nav/pages.ts`)

`{ key, href, label }` for Idővonal, Épület, Építők, Lakók, Névadó, Impresszum, in that order. The four `ArticlePage` keys also carry the background teaser's title.

### Target

A tagged union; the editor names the target, the code builds the URL:

| `kind` | Fields | URL |
|---|---|---|
| `article` | `page: ArticlePage`, `fragment` | `/<page>/#<fragment>` |
| `event` | `id`, `theme: EventThemeSlug` | `/idovonal/<theme>/#<id>` |
| `song` | `anchor` | `/idovonal/zene/#<anchor>` |

### Opening (featured item 1)

`kicker`, `title`, `teaserHtml`, `linkLabel`, `figure` (resolved to the target article's `StoryFigure`; its image and alt are reused), `figureCaption` (replaces the article caption on the home page), `target` (must be `article`). The home page also reads the house name and façade from `site.yaml` (`hero.eyebrow`, `hero.title`, `hero.titleAccent`, `hero.photo`).

### Featured story (items 2–6)

`kicker` (the date shown), `title`, `target`, `href` (derived).

### Background article

`page: ArticlePage`, `teaser`. The title and href come from `pages.ts`.

### Moved anchor

A string from `src/lib/legacy/moved-anchors.json`. It is frozen and never derived from current data ([R5](research.md#r5-the-moved-anchor-list-and-forwarding)).

## Validation

Each rule stops every build, draft or release, with a message naming the file, entry and field. Schema-level rules come from `astro/zod`; cross-checks run in `src/lib/themes/build.ts`.

| Rule | Where |
|---|---|
| `themes` on an event is a non-empty list of distinct `EventThemeSlug` values | schema |
| Unknown keys anywhere in `themes.yaml` | schema (`strictObject`) |
| `themes` holds each of the 7 slugs exactly once | build |
| `relatedPages` has 1–2 distinct pages; `relatedThemes` has 2 distinct slugs, not the theme itself | schema + build |
| Every event theme has at least one event; `zene` has at least one song (spec FR-017 "empty theme") | build |
| `featured` has exactly 5 items; `articles` covers the 4 pages exactly once | schema + build |
| `opening.target.kind` is `article` | schema |
| `opening.figure` is a figure id on the target article | build |
| An `article` target's fragment exists as `id="<fragment>"` in `src/pages/<page>/index.astro` | build |
| An `event` target's id exists, and the event carries the stated theme | build |
| A `song` target's anchor exists | build |
| The six featured URLs are distinct | build |
| `teaser`, `intro`, `title`, `shortLabel` are non-empty after trimming; inline Markdown renders | schema + build |

The article-anchor check reads the page's source file, because the article pages are hand-written Astro and not data. Linkinator's fragment check in `pnpm test:site` is the second safety net.

## State transitions

None at build time. In the browser, `/idovonal/` keeps the existing scope state machine. One change: widening for a linked target updates `html[data-scope]` but does not write `localStorage` ([R6](research.md#r6-arriving-at-a-target-on-idovonal)).
