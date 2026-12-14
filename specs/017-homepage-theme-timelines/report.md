# Report: Home page and themed timelines

Measured on 2026-12-14 on the release build (`pnpm build:release`), locally, with Chromium and the
`lighthouserc.json` settings (mobile profile, statistics notice in its initial state).

## Lighthouse

From the `pnpm lighthouse` gate, one run per URL. Every assertion passed on all nine URLs.

| URL | Performance | Accessibility | SEO | LCP | CLS | TBT | Total weight |
|---|---:|---:|---:|---:|---:|---:|---:|
| `/` | 0.99 | 1 | 1 | 1.81 s | 0.003 | 0 ms | 126 KB |
| `/idovonal/` | 0.97 | 1 | 1 | 2.05 s | 0 | 68 ms | 315 KB |
| `/idovonal/epites/` | 1 | 1 | 1 | 1.51 s | 0.002 | 4 ms | 120 KB |
| `/idovonal/zene/` | 1 | 1 | 1 | 1.59 s | 0.001 | 0 ms | 182 KB |

The other five URLs (`/epulet/`, `/epitok/`, `/lakok/`, `/nevado/`, `/impresszum/`) scored 0.99–1
on Performance with TBT 0 ms.

## TBT on `/idovonal/`

Three extra runs before the gate: 0, 7 and 7 ms (Performance 0.99, LCP 1.96–2.04 s). The plan
expected 104–160 ms, as measured on the old home page before 016. The value is well under
100 ms, so none of the R14 fixes was applied and `lighthouserc.json` has no TBT exception.

## HTML and JS sizes

| Page | HTML | HTML, brotli | JS on load, brotli |
|---|---:|---:|---:|
| `/` | 83.7 KB | 20.2 KB | 1.9 KB |
| `/idovonal/` | 766.3 KB | 80.5 KB | 10.3 KB |
| `/idovonal/epites/` | 139.3 KB | 22.7 KB | 6.6 KB |
| `/idovonal/haboru/` | 123.3 KB | 21.1 KB | 6.6 KB |
| `/idovonal/bunugyek/` | 110.7 KB | 20.5 KB | 6.6 KB |
| `/idovonal/sport-tudomany/` | 142.6 KB | 24.0 KB | 6.6 KB |
| `/idovonal/reklamok/` | 236.3 KB | 29.8 KB | 6.6 KB |
| `/idovonal/utca/` | 138.2 KB | 22.6 KB | 6.6 KB |
| `/idovonal/zene/` | 93.2 KB | 18.9 KB | 4.0 KB |
| `/epulet/` | 109.0 KB | 26.1 KB | 6.4 KB |
| `/epitok/` | 79.7 KB | 23.6 KB | 6.4 KB |
| `/lakok/` | 131.1 KB | 31.1 KB | 6.6 KB |
| `/nevado/` | 65.2 KB | 18.7 KB | 6.4 KB |
| `/impresszum/` | 46.7 KB | 13.3 KB | 1.9 KB |

- The old home page was 762.5 KB, or 80.4 KB brotli. The new `/` is a quarter of that.
- „JS on load” counts the external scripts each page references and their static imports. The
  PhotoSwipe core loads only when an image is opened. Inline scripts are part of the HTML size.
- All JS in `dist/_astro`: 14 files, 92.5 KB, or 26.4 KB brotli. The site-wide total stays over
  the 20 KB cap, as recorded since feature 001.

## Copy for the owner to confirm (research R17)

The plan does not give these texts, so they were written in its voice:

| Where | Text |
|---|---|
| `/` `<title>` | Dembinszky utca 18. – egy erzsébetvárosi bérház története |
| `/` description | Ki tervezte a Dembinszky utca 18.-at? Levéltári iratok, lakók, régi hirdetések és fényképek egy erzsébetvárosi bérház múltjából. |
| `/idovonal/` `<title>` | Teljes idővonal, 1873–1968 – Dembinszky utca 18. |
| `/idovonal/` kicker and h1 | Dembinszky utca 18. · Teljes idővonal |
| `/idovonal/` description | the old home page description, with the derived count |
| `/idovonal/` lead | `hero.arcNote`, unchanged, then „173 esemény és 8 dal” |
| `/idovonal/` view line | Most látható: 128 esemény és 8 dal (follows the slider) |
| Legend short line | Az ikonok a történet léptékét és az állítások bizonyosságát jelzik. |
| Footer second line | Egy erzsébetvárosi bérház története |
| Theme page kicker | Az idővonal témái |
| Theme page parts | Kapcsolódó írás: / Kapcsolódó írások: · További témák |
| Card links on theme pages | A teljes idővonalon · A téma elejére |
| Home section headings | Még öt történet a házból · Témák az idővonalból · Háttérírások · Források és kapcsolat |

## Departures from the plan documents

- The two home images form one `figure` with one caption of two lines, instead of two
  `figure`s. Plan v5 asks for „egyetlen képpár”.
- The visually hidden suffix of „A teljes idővonalon” is „: <title>”, as T012 asks. Older
  controls, such as the play button, keep their „ – <title>” suffix.

## Found, not changed

- `/impresszum/` scrolls sideways at 320 and 360 px: the operator `dl` keeps its two-column grid
  and the e-mail address does not wrap. The live site does the same, so this predates the
  feature.
