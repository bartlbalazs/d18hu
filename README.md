# D18 — Dembinszky utca 18. history timeline

A static, Hungarian-language website telling the history of the condominium building at
Dembinszky utca 18., Budapest, from 1873 to 1968. It has 14 pages:

- `/`, the home page: the authorship question with the façade and the plan detail, five short
  stories, the seven themes and the four articles;
- `/idovonal/`, the full timeline: a legend, four full-height era openers and every event from
  the research file, with the songs among them;
- seven theme pages, `/idovonal/<theme>/`: six event selections and the songs
  (`/idovonal/zene/`), each in full-timeline order;
- four story pages, `/epulet/` (the building), `/epitok/` (the builders), `/lakok/` (the
  residents) and `/nevado/` (the street's namesake), and `/impresszum/` (legal notice).

**Live site: <https://www.dembinszky18.hu/>**, deployed on
[Firebase Hosting](https://firebase.google.com/docs/hosting) (see [Publishing](#publishing)).

The site is plain HTML generated at build time with [Astro](https://astro.build/). It works
without JavaScript. Optional scripts add a zoomable image viewer
([PhotoSwipe](https://photoswipe.com/)), a small menu script that closes the Menü panel, an
era bar that marks the era being read, a timeline scope slider, an in-page music player for the
„Mit hallgatott Budapest?” songs, and consent-gated visitor statistics (see
[Statistics](#statistics-google-analytics)). It was specified and built with
[GitHub Spec Kit](https://github.com/github/spec-kit): see `specs/001-d18-history-timeline/`,
`specs/002-epitok-nevado-pages/`, `specs/003-firebase-publishing/`, `specs/004-mobile-navigation/`,
`specs/005-google-analytics/`, `specs/006-timeline-closing/`, `specs/007-lakok-page/`,
`specs/009-lakok-source-images/`, `specs/010-timeline-scope-slider/`,
`specs/011-timeline-music-layer/`, `specs/013-epulet-page/`,
`specs/014-timeline-research-update/`, `specs/015-source-criticism-disclosure/` and
`specs/017-homepage-theme-timelines/`.

## Requirements

- Node.js 22 LTS (`nvm use` reads `.nvmrc`)
- pnpm via Corepack (`corepack enable`; the version comes from `packageManager` in `package.json`)
- `uv`, only to regenerate fonts (`pnpm fonts:subset`)
- Chrome or Chromium, only for `pnpm lighthouse` (set `CHROME_PATH`)

## Quick start

```sh
scripts/start-local.sh             # dev server with live reload: http://localhost:4321
scripts/start-local.sh --preview   # production-like: builds dist/ (draft) and serves it
```

The script switches to the Node version in `.nvmrc` via nvm, runs the pinned pnpm through
Corepack, and installs dependencies when they are missing or the lockfile changed. Extra
arguments go to Astro, e.g. `scripts/start-local.sh --port 5000` or `--host` to open the site
from a phone on the same network. Stop it with Ctrl+C. A server still running from an earlier
start is stopped first, since Astro allows only one per project.

Manual equivalent:

```sh
nvm use
corepack enable
pnpm install --frozen-lockfile
pnpm dev                 # http://localhost:4321, draft mode
```

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Local development server (draft mode) |
| `pnpm build:draft` | Builds `dist/` even if editorial data is missing; prints the missing items, shows a draft banner and marks every page `noindex` |
| `pnpm build:release` | Builds the publishable site; **fails** while any editorial item is missing |
| `pnpm preview` | Serves the built `dist/` locally |
| `pnpm test` | Unit tests (timeline parser, ids, dates, timeline scope, music entries, editorial checks, statistics) |
| `pnpm test:site` | Run after a build: checks the output (event counts, local images, metadata), validates the HTML and checks internal links |
| `pnpm check` | Type check |
| `pnpm lighthouse` | Lighthouse mobile audit against the constitution's budgets (reports stay local in `.lighthouseci/`) |
| `pnpm site:publish` | Checks everything, builds the release and deploys it to Firebase Hosting (see [Publishing](#publishing)) |
| `pnpm verify:live` | Link check and Lighthouse audit against the live site |
| `pnpm images:fetch` | Downloads new or changed `Kép URL` images (or copies local ones from `assets/`) into `src/assets/archive/` (commit the result) |
| `pnpm images:check` | Reports whether the original archive image URLs still respond |
| `pnpm fonts:subset` | Regenerates the subset web fonts in `src/fonts/` (commit the result) |
| `node scripts/timeline-snapshot.ts write\|check <file>` | Saves, or compares against, a snapshot of every event's metadata (ids, dates, scope, certainty, titles, images, sources and counts). Use it around editorial passes that should only change wording |

Regular builds never touch the network: archive images and fonts are committed.

## Editing the content

The timeline content lives in these files, and you never need to touch the code to change it.
The four story pages are the exception (see [Story pages](#story-pages)).

| File | What it holds |
|---|---|
| `input/timeline.md` | The research timeline: four era tables, one row per event. Dates and descriptions are published word for word. |
| `editorial/events.yaml` | Per-event extras, keyed by event id: title, image caption/alt/credit/licence, document highlight, themes |
| `editorial/themes.yaml` | The home page's opening and five stories, the seven themes and the four article teasers |
| `editorial/site.yaml` | Opening texts, era intros and headings, building address, Impresszum, Google Analytics measurement ID |
| `editorial/music.yaml` | The „Mit hallgatott Budapest?” songs shown among the events: year, title, credit, note, recording |
| `assets/facade4.png` | Present-day facade photo on the home page |

Workflow: run `scripts/start-local.sh`, edit a file, reload the browser (restart the script if a
change does not show up). To rebuild the static site in `dist/`, run `pnpm build:draft`, then
`pnpm test:site` to check it; `scripts/start-local.sh --preview` does the build and serves it.
The build stops with a clear message if something is malformed, and prints the missing items.

### Add or change an event

1. Add a row to the right era table in `input/timeline.md`, in date order. Every row needs all
   seven columns; write `—` for an empty cell:

   ```markdown
   | 1912. máj. 3. | D18 | Mi történt, és miért fontos. | Valószínű | [Forrás neve](https://…) | — | Cikkötlet |
   ```

   - **Sáv** (lane): `D18`, `D18 • személy`, `Környék`, `Magyarország` or `Világ`
   - **Bizonyosság** (certainty): `Igazolt`, `Valószínű`, `Feltételezés`, or `—` for background events
   - Descriptions may use `**bold**`, `*italic*`, `[links](https://…)` and `<br>` to start a new line
   - **Külső forrás** (sources) takes Markdown links: `https://…`, or a page of this site such as
     `[Épület](/epulet/#erkely)`, which is shown without the external-link icon
   - Everything after the fourth era (e.g. "Nyitott kérdések…") is never published
2. Run `pnpm build:draft`. The new event appears in the missing-items list with its id (the date
   plus the first four words, e.g. `1912-maj-3-mi-tortent-es-miert`).
3. Give it a title in `editorial/events.yaml` under that id:

   ```yaml
   1912-maj-3-mi-tortent-es-miert:
     title: Rövid, beszédes cím
   ```

Changing a row's date or first four words changes its id: the build then stops and names the
`events.yaml` entry to rename. Editing the rest of the description is safe.

### Add an image to an event

1. In the row's **Kép URL** column, put either
   - the direct image-file URL (not the archive page), or
   - a local file (JPEG, PNG or WebP) you copied into `assets/`, e.g. `assets/events/kapu-1903.jpg`
     (path from the repository root; use a name without spaces).
2. Run `pnpm images:fetch`. It downloads or copies the image into `src/assets/archive/`; commit
   the result (and the file in `assets/`). Run it again after replacing a local file.
3. Describe it in `editorial/events.yaml`:

   ```yaml
   1912-maj-3-mi-tortent-es-miert:
     title: Rövid, beszédes cím
     image:
       alt: What the picture shows, for screen readers
       caption: The caption shown under the image
       credit: Fortepan / donor name
       license: CC BY-SA 3.0
       sourceUrl: https://fortepan.hu/hu/photos/?id=…   # optional for your own photos
       sourceLabel: Fortepan …
       depictsHouse: false   # true only if it provably shows no. 18
       kind: photo           # or: document
   ```

### Add a document highlight

A short quoted line from a source, shown as a card under the event. It stays hidden until you
have checked it against the original and set `verified: true`:

```yaml
  highlight:
    kind: transcription   # or: excerpt
    label: Korabeli hirdetés · Eperjesi Lapok, 1903
    text: Budapest, VII., Dembinszky-utca 18.
    verified: true
```

### Add source criticism to an event

When a card's description mixes the story with the evidence behind it, keep the story and any
caution a reader needs in the description. Move the detailed reasoning into `sourceCriticism`:
conflicting readings, identification arguments, the limits of a document type, court-case
stages and negative results. The card shows it in a closed „Forráskritika és pontosítások”
section above the source links:

```yaml
  sourceCriticism:
    - "One paragraph per item. Inline Markdown only: **bold**, *italics* and https:// or site links."
    - "A second paragraph."
```

- Keep the description's first four words: they are part of the event id.
- Don't move story content or source links into the notes. Leave short, clear cards without notes.
- Rules and examples: `specs/015-source-criticism-disclosure/contracts/source-criticism-field.md`.

### Tag an event with a theme

Each event theme page lists the events tagged with it, in full-timeline order. Add the theme's
slug to the event in `editorial/events.yaml`:

```yaml
1904-jul-1-jul-10-nyoma-vesz-budapesten-tarcsai:
  title: Eltűnik egy repülőgép-tervező
  themes: [bunugyek, sport-tudomany]
```

- The six event themes are `epites`, `haboru`, `bunugyek`, `sport-tudomany`, `reklamok` and
  `utca`. Songs are not tagged: `/idovonal/zene/` shows every song in `editorial/music.yaml`.
- An event can have several themes, or none: then it shows only on the full timeline.
- The counts on the home page and the era labels on a theme page follow from the tags.

### Edit the home page and the themes

`editorial/themes.yaml` holds:

- `opening`: the authorship question at the top of `/` (kicker, title, teaser, button label, the
  plan image by its Épület figure id and its caption) and the article section it links to;
- `featured`: the five stories under it, each a date (`kicker`), a title and a `target`;
- `themes`: for each of the seven themes its `slug`, `title`, `shortLabel` (the local menu),
  `teaser` (the home page), `intro` (the theme page), `relatedPages` (1–2 of `epulet`, `epitok`,
  `lakok`, `nevado`) and `relatedThemes` (exactly 2 other themes), in menu order;
- `articles`: the teaser line of each of the four articles on the home page.

A `target` is one of:

```yaml
target: { kind: article, page: lakok, fragment: petrovits-robert }   # an id in src/pages/lakok/index.astro
target: { kind: event, id: 1947-jun-30-a-moszkvai-radio-hadifogoly, theme: haboru }
target: { kind: song, anchor: zene-1968-amikor-en-meg-kissrac-voltam }
```

The build stops and lists every problem when a slug is missing or repeated, a theme names itself
as related or has no events, an article fragment or event id does not exist, an event is not
tagged with the theme its target names, two featured links lead to the same place, or a text is
more than one paragraph. Field rules: `specs/017-homepage-theme-timelines/contracts/themes-data.md`.

### Add or change a song

The timeline's music layer, „Mit hallgatott Budapest?”, lists songs that Budapest could hear at
the time, one card per song. `editorial/music.yaml` has one `music_timeline` block (`schema_version: 1`,
`label: Mit hallgatott Budapest?`, `cta_label: Meghallgatom`: the build only accepts these values) and a
list of `items`:

```yaml
  - type: music
    year: 1935                          # the year the note is about (e.g. the Budapest premiere)
    slug: 1935-szomoru-vasarnap         # optional; checked against year and title
    anchor_id: zene-1935-szomoru-vasarnap  # optional; checked the same way
    title: Szomorú vasárnap
    credit: Kalmár Pál · Seress Rezső   # the line under the title on the card
    composer: Seress Rezső              # optional, as are lyricist and work
    lyricist: Jávor László
    description: Two to four sentences: why this song, what it shows about its time.
    playback_source: youtube
    youtube_url: https://www.youtube.com/watch?v=XXXXXXXXXXX
    youtube_id: XXXXXXXXXXX             # optional; checked against the URL
    youtube_embed_url: https://www.youtube-nocookie.com/embed/XXXXXXXXXXX  # optional; checked
    recording_artist: Kalmár Pál        # who is heard; shown in the player
    recording_relation: period_recording_reissue  # a snake_case word: period_recording, later_recording,
                                                  # author_period_recording, hungaroton_reissue, …
    recording_note: How the recording relates to the year; shown in the card's „Források” panel.
    recording_year: 1935                # optional; these build the card's short recording line
    recording_release_year: 1993
    recording_label: Columbia
    recording_catalog_number: E 972
    recording_source: János vitéz (1938), hangosfilm  # for editors, not shown
    sources:
      - title: Forrás neve
        url: https://…
        purpose: what it proves (for editors, not shown)
    media:                              # optional: one archive image for the card
      src: kalmar-pal.jpg               # a file name in src/assets/music/ (jpg, png or webp)
      alt: Kalmár Pál portréja          # what the image shows; required for release unless decorative: true
      caption: Kalmár Pál az 1930-as években  # optional; shown in the „Források” panel
      credit: Fortepan / Ismeretlen     # required for release
      license: CC BY-SA 3.0             # required for release
      license_url: https://creativecommons.org/licenses/by-sa/3.0/  # optional; links the licence
      modifications: "módosítás: kicsinyítve"  # optional; what was changed (CC BY-SA asks for it)
      source_title: Fortepan 12345      # optional link in the panel
      source_url: https://fortepan.hu/…
      position: 50% 30%                 # optional focus point of the crop (default 50% 50%)
```

- The card is placed in the era containing `year`, after that era's events of the same or an
  earlier year. Its anchor is `#zene-<year>-<title>`, e.g. `/#zene-1935-szomoru-vasarnap`.
- `youtube_url` may be a `watch?v=`, `youtu.be/`, `/embed/`, `/shorts/` or `/live/` address. The
  build reads the video id from it and stops if it can't, if `youtube_id`, `youtube_embed_url`,
  `slug` or `anchor_id` disagree, or if two songs share an anchor or a video.
- Under the note the card shows a short recording line built from these fields, e.g.
  „Felvétel: Fráter Lóránd, 1914” and „Columbia E 972 · gramofonfelvétel a szerző előadásában”.
  Without `recording_year`, a period recording shows the song's year and any other shows none.
  Each `recording_relation` appears as a Hungarian phrase from `RECORDING_RELATIONS` in
  `src/lib/timeline/music.ts` (`period_recording` „korabeli felvétel”, `period_recording_reissue`,
  `author_period_recording`, `archival_film_recording`, `later_recording`, `hungaroton_reissue`); a
  new relation needs a row there, or the build stops naming the song.
- The sources, the `recording_note` and the image credit sit in a closed „Források · N” panel.
- `media` is the only image field (`image_url`, `thumbnail`, `cover`, … are rejected, as is any
  unknown field). Put the file in `src/assets/music/`; the build stops if it is missing, and a
  release build also needs `alt` (not a generic word such as „kép”), `credit` and `license`. Every
  card image gets the same muted treatment and fade in CSS: wide cards show it on the right, narrow
  ones as a low band under the credit. Cards never show a YouTube image.
- Test a new recording in the player: many label uploads play on YouTube but refuse embedding
  (YouTube error 150), and the player then shows „Ez a felvétel jelenleg nem játszható le itt.”
  with a „YouTube ↗” link.
- A note should give this song's own reason for being there, and must not claim that the residents
  of no. 18 listened to it. A note can carry `descriptionNeedsReview: true` until it is checked. A
  missing note or recording, or an unreviewed note, is listed by `pnpm build:draft` and blocks
  `pnpm build:release`.

### Site texts

`editorial/site.yaml` holds the home page kicker and façade photo and the full timeline's lead
(`hero`), the text on each era opener (`eras`:
`intro`, `eventsHeading`, and `backgroundYear`, the large number in the background), the address
used for search engines (`building`) and the Impresszum, including the hosting provider
(`hostingProvider`, `hostingAddress`, `hostingContactUrl`), which Hungarian law requires there. Empty strings count as missing; never
fill the Impresszum with placeholder data. To replace the facade photo, overwrite
`assets/facade4.png` and update `hero.photo` (alt, caption, credit, source link). The Építők
opening photo (`assets/facade5.png`) shows the same credit. The Lakók opening photo
(`assets/facade6.png`, another Globetrotter19 photo) has its caption and credit in
`src/pages/lakok/index.astro`. The Épület page opens with `assets/facade4.png` and takes its
credit from `hero.photo`.

### Story pages

`/epulet/`, `/epitok/`, `/lakok/` and `/nevado/` are written by hand in
`src/pages/<page>/index.astro`, so each can have its own layout (opening image, pull quotes,
record excerpts, numbered sources). Their first versions were transcribed from the drafts in
`input/epulet.md`, `input/epitok.md`, `input/lakok.md` and `input/nevado.md`; the build never reads
those drafts, so edit the `.astro` files to change a story page. Story page images are committed
in `src/assets/pages/`: the Névadó portrait, the Lakók source images in `src/assets/pages/lakok/`
and the Épület document photos in `src/assets/pages/epulet/`. Their captions, alt texts, credits,
source links and display widths are in `src/lib/lakok/figures.ts` and `src/lib/epulet/figures.ts`;
the shared type and sizing helper is `src/lib/images/story-figures.ts`. Strip camera and location
metadata from a phone photo before committing it.

Lakók and Épület set each period in a band with its home-timeline era colour (`story-band--1`
to `--4` in `src/styles/story.css`); Lakók shows the 1944–1945 section in the dark era tone.
Épület's figures carry anchors (`kep-1` …) that its source list links to. The Építők article ends
with a postscript pointing to the Épület findings on the authorship question.

Lakók's three name lists are collapsible `<details>` blocks, closed on load;
`src/scripts/print-details.ts` opens them while the page is printed. It ends with a note
offering correction or removal, linked to the impresszum contact address.

### Layout and design

The look is code, not content: components in `src/components/`, styles in `src/styles/`
(colours and fonts in `tokens.css`). It follows the owner's visual guide (5th version,
14 December 2026; see `specs/018-visual-design-guide/`).

- **Design tokens** (`src/styles/tokens.css`): the palette (paper `#F8F5ED`, highlight
  `#F0EBDF`, rule `#CFC4B2`, ink `#30271F`, accent `#904525`, button `#64422F`), the type scale,
  the 1150 px content width, the 44 px target size and the icon sizes. Shared patterns built on
  them, such as the primary button, kickers and icon links, are in `base.css`.
- **Fonts**: Cormorant Garamond 400 (normal and italic) for titles and Carlito 400/700 for text,
  subset to Latin and Hungarian WOFF2 files in `src/fonts/` (about 72 KB together). Carlito is
  subset with `--no-hinting`. `pnpm fonts:subset` regenerates them from the pinned
  `@fontsource` packages.
- **Icons**: the guide's icon pack is in `src/icons/` (one SVG per theme and control; see its
  README). `src/lib/icons.ts` inlines them into the HTML with `icon(id)`, as decorative
  `currentColor` drawings. The scope and certainty marks the pack has no drawing for (house, area,
  Hungary, world, probable, hypothesis) and the player's pause still come from `lucide-static`.

The top menu (`src/components/SiteHeader.astro`) has six links, read with the footer's from
`src/lib/nav/pages.ts`: Idővonal, Épület, Építők, Lakók, Névadó and Impresszum. It is one row
from 940 px wide. On narrower screens the header shows a **Menü** button that opens the same
links as a panel and reads **Bezárás** while it is open. It is a native HTML popover, so it
works without JavaScript.
`src/scripts/site-menu.ts` closes the panel after a link is chosen. On theme pages Idővonal is
marked as the parent section.

The full timeline and the theme pages share a local menu, „Az idővonal témái”
(`src/components/TimelineSubnav.astro`): a native disclosure on phones, a wrapping row from
940 px. `/idovonal/` also has an era bar (`src/components/TimelineEraNav.astro`), which stays in
its place under the page header and marks the era being read (`src/scripts/era-nav.ts`, era picked by
`src/lib/nav/current-era.ts`). Each era opener has a „Korszakok ↑” link back to it. Theme pages reuse the event and music cards with two extra links,
„A teljes idővonalon” and „A téma elejére”, and have no slider.

The full timeline has a slider, „Milyen messzire nézzünk a háztól?”, with four cumulative
steps: Ház, Környék, Magyarország and Világ. Each step also shows the narrower ones, and the page
opens at Környék. The page header repeats it as the „Lépték” scale (`src/components/ScopeInline.astro`),
and the two move together. Moving the header scale leaves the page where it is; moving the floating
one keeps the event being read in view. From 1100 px wide the slider is a panel beside a narrower timeline, hidden over the
chapter openers. Below 1100 px it opens from a round button in the lower right corner. A link to
a hidden event widens the view to show it, without changing the saved setting. Without JavaScript every event shows and there is no
slider. The setting is remembered (`localStorage` key `d18-idovonal`) only after the visitor
accepts the statistics notice, and it is deleted when they withdraw. The logic is in
`src/lib/timeline/scope.ts`, the markup and the no-flash inline script in
`src/components/ScopeSlider.astro`, and the behaviour in `src/scripts/timeline-scope.ts`. The
Jelmagyarázat, closed under a one-line summary and opened by a `#jelmagyarazat` link, ends with
a description of it, edited in `src/components/Legend.astro`.

Music cards (`src/components/MusicEntry.astro`) are timeline rows but not events: they have no
`data-event-id`, don't count in the era totals or the structured data, and show from the Környék
step up. Like an event, each card has its year in the date column and its note icon on the axis.
„▷ Meghallgatom” plays the song in one shared player fixed to the bottom of the screen
(`src/components/MusicPlayer.astro`, behaviour in `src/scripts/music-player.ts`, data logic in
`src/lib/timeline/music.ts`). The YouTube player (`youtube-nocookie.com`) is created only on the
first press, which counts as consent to that embed (constitution IV); before it the page makes no
request to YouTube, and there is never more than one player. It is driven through the embed's
postMessage commands, without YouTube's API script. YouTube's embed rules ask for a player at
least 200 × 200 px with nothing over it, so the video area never gets smaller. Without JavaScript
each card shows a plain „YouTube ↗” link instead. The fixed consent notice and the player share
the page's bottom space through `--consent-notice-height` and `--music-player-pad` (`body` in
`src/styles/base.css`).

After the last event, the timeline's axis stops and a short centred line and „A történet
folytatódik” close the page, inviting residents to write. Its text is edited in
`src/components/TimelineClosing.astro`.

### Old links

The full timeline lived on `/` until December 2026, so shared links such as
`/#1903-dec-17-a-wright-testverek-vegrehajtjak` still point there. A small inline script on `/`
only (`src/components/LegacyLinkForwarder.astro`) sends a known old target to the same place on
`/idovonal/`, keeping any query string. The list of moved ids, `src/lib/legacy/moved-anchors.json`,
is frozen: new events and songs live only on `/idovonal/` and never need adding. The `-cim` title
anchor of a listed card is forwarded too. Without JavaScript the old link opens the home page.

### Publishing

`pnpm build:release` builds the site for `https://www.dembinszky18.hu/`; set `SITE_URL` to build
for another address, such as a staging copy. It refuses to run while any editorial item is
missing: new events or images show up in the `pnpm build:draft` list until their title is
reviewed and their alt text, caption, credit and licence are filled in.

Document highlights (the 1903 Mautner advertisement, the 1904 Tarcsai clipping) stay hidden
until their transcription is checked against the original and set to `verified: true`.

The site is hosted on Firebase Hosting, in the project named in `.firebaserc` and owned by the
owner's personal Google account (never a work account). `firebase.json` holds the hosting
settings: trailing-slash redirects, the `404.html` page, caching and security headers.
The Firebase CLI is a pinned devDependency, so always run it as `pnpm exec firebase`.

#### One-time setup

Creating the Firebase project and connecting the domain is described in
[docs/domain-setup.md](docs/domain-setup.md).

#### Routine publishing

```sh
pnpm site:publish   # commit first: refuses uncommitted changes
pnpm verify:live    # afterwards: live link check and Lighthouse
```

`site:publish` runs `check`, `test`, `build:release` and `test:site`, refuses draft output, and
deploys only when all of them pass and the CLI is logged in as the owner account set in
`scripts/publish.sh`. Each release is labelled with its commit.

#### Rollback

In the console, go to Hosting → Release history, open the previous release's ⋮ menu and
choose **Roll back**. It takes about a minute.

### Statistics (Google Analytics)

Visitor statistics go to a Google Analytics 4 property, and only for visitors who accept the
notice at the bottom of the page ("Elfogadom"). Before a choice, after "Nem kérem", with a
browser Do Not Track / Global Privacy Control signal, or without JavaScript, nothing is loaded
from Google and no cookie is set. "Statisztikai beállítások" in the footer changes the choice; the
Impresszum explains the data processing (Adatkezelés). Accepting also lets the home page remember
the timeline slider setting in the browser; withdrawing deletes it.

Page views are counted, plus three events: `archive_source_click` (any external link in the page
content), `image_zoom` (a photo opened in the viewer) and `era_select` (an era chosen in the
menu). On the home page, `src/scripts/music-player.ts` also reports `music_play`,
`music_pause`, `music_change`, `music_close`, `music_jump_to_timeline` and `music_open_youtube`
(with `year`, `title`, `artist`, the recording's performer, and `youtube_id`). The code is
`src/scripts/statistics.ts`, with the pure logic in `src/lib/statistics/`.

**Turning it on or off.** Set `analytics.measurementId` in `editorial/site.yaml` to the
property's measurement ID (`G-…`), or leave it empty to build without any analytics. The ID is
public by design (it is in every published page), so committing it is fine; there are no API keys
or other secrets. Draft builds and `pnpm dev` never include analytics, and the script only runs
on the site's own hostname (`www.dembinszky18.hu`), not on `dembinszky18.web.app` or local
previews.

**One-time setup**, with the owner's personal Google account:

1. At <https://analytics.google.com/>, create a property (time zone Hungary) with a Web data
   stream for `https://www.dembinszky18.hu`, and copy its measurement ID.
2. In the data stream, turn **Enhanced measurement** off, so only page views and the events
   above are collected.
3. Admin → Data collection and modification → **Data retention**: 2 months. **Data collection**:
   Google signals off, granular location and device data off.
4. Admin → Account settings: turn all **data sharing** settings off.
5. Admin → Custom definitions: add event-scoped dimensions `source_url`, `timeline_event`,
   `image_name` and `era` (and `year`, `title`, `artist`, `youtube_id` for the music events), to see
   the event details in reports (Real-time shows them anyway).
6. Put the ID in `editorial/site.yaml`, commit, and run `pnpm site:publish`. Accept the notice on
   the live site and check that the visit shows up under Reports → Real-time.

## Project layout

```text
input/timeline.md        research source (read-only for the build)
input/epulet.md, epitok.md, lakok.md, nevado.md  drafts the story pages were transcribed from (not read by the build)
editorial/               owner-maintained YAML (titles, captions, credits, site texts, songs)
assets/facade4.png       home page façade photo
scripts/                 image download/check, font subsetting, timeline snapshot, local start, publishing
src/lib/                 pure logic: parser, ids, dates, timeline scope, music entries, editorial checks, themes, page list, SEO helpers, statistics
src/lib/legacy/moved-anchors.json  frozen list of ids that moved from / to /idovonal/
src/lib/lakok/figures.ts, src/lib/epulet/figures.ts  captions, credits and sizes of the story page images
src/scripts/             browser scripts: image viewer, menu, era bar, timeline scope slider, music player, consent and statistics, print helper
src/components/          Astro components (header, footer, legend, scope slider, era bar, theme menu, theme header and footer, era opener, event, music card and player, figure, old-link forwarder)
src/pages/               /, /idovonal/ (with [theme].astro and zene/), /epulet/, /epitok/, /lakok/, /nevado/, /impresszum/, 404, sitemap, robots, manifest, icons
src/assets/archive/      downloaded archive images + manifest.json (committed)
src/assets/music/        archive images for the music cards, added by hand, with sources.yaml provenance (committed)
src/assets/pages/        story page images (committed); lakok/ and epulet/ hold the page's source images
src/fonts/               subset WOFF2 fonts + licences (committed)
src/icons/               the visual guide's icon pack (SVG, committed)
tests/unit/, tests/site/ Vitest suites
specs/                   Spec Kit feature spec, plan, research, data model, contracts
.specify/, .claude/      Spec Kit configuration and commands
firebase.json, .firebaserc  Firebase Hosting settings and project
lighthouserc*.json       Lighthouse budgets for the local build and the live site
docs/                    one-time setup guides (domain and hosting)
```

## Principles and supply chain

The project constitution (`.specify/memory/constitution.md`) requires static HTML, a strict
mobile performance budget, a mobile-first layout, no bloat and rich metadata for search engines.
Its only runtime third-party exception is one analytics service that loads after consent.

All dependencies are pinned to exact versions with a committed `pnpm-lock.yaml`. pnpm refuses
packages published less than 7 days ago (`minimumReleaseAge` in `pnpm-workspace.yaml`), and
Dependabot uses the same 7-day cooldown (`.github/dependabot.yml`). The fonttools version used
for font subsetting is pinned in `scripts/subset-fonts.sh`.

## Spec Kit workflow

New features follow the same steps in Claude Code: `/speckit-specify` → `/speckit-clarify` →
`/speckit-plan` → `/speckit-tasks` → `/speckit-implement`. Spec Kit was initialised with
`specify-cli` v1.0.8 (commit `0cc9a6a1159471a3108b9bad718ba17006dd6039`).
