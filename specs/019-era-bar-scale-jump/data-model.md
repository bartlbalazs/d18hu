# Data Model: A still era bar and a scale that keeps the page in place

No editorial data, schema or build-time data changes. The only state is the existing client-side scope, and this feature changes how a scope change keeps the page position.

## Scope change (client-side, `src/scripts/timeline-scope.ts`)

| Field | Meaning |
|---|---|
| `scope` | The new step: `house`, `area`, `hungary` or `world` (unchanged). |
| `origin` | New. The element the reader used: a `.scope__range` input or a `[data-scope-step]` label. It is absent for arrival by link. |
| `announce` | Whether to announce the new count (unchanged). |

## Position anchor

| Origin | Anchor | Kept still |
|---|---|---|
| Inside `.timeline-intro__scope` (header slider or its labels) | That block | Its top, within 2 px (FR-001). |
| Inside `#ido-latomezo` (floating panel or round button) | The first shown event below the site header | Its top. If it is hidden, the nearest shown event goes to the header line (FR-002, as today). |
| None (arrival by link, `arrive()`) | Not used | The target is scrolled into view, as today. |

## Era band and openers (markup)

| Element | Change |
|---|---|
| `nav.era-nav` | Gets `id="korszakok"` and `tabindex="-1"`, and stays in the page flow at every width. |
| `.era-opener__top` | Gets `a.era-opener__back[href="#korszakok"]` („Korszakok” plus `arrow-up`), which replaces the decorative house name. |

See [contracts/page-markup.md](contracts/page-markup.md) for the exact markup.
