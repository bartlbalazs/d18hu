# Contract: icons

## Markup

`src/lib/icons.ts` returns every icon as inline SVG in this form:

```html
<svg class="icon" data-icon="<id>" viewBox="…" aria-hidden="true" focusable="false">…</svg>
```

- There is no `width` or `height` attribute; CSS sets the size from the tokens.
- The stroke is `currentColor`, so the icon takes the colour of its link or button.
- The icon is never the only content of a link or button. An icon-only button carries an `aria-label` that names the action, or a visually hidden text.
- `data-icon` is for tests and styling hooks only.

## Sources

| Ids | Source |
|---|---|
| `epites`, `haboru`, `bunugyek`, `sport-tudomany`, `reklamok`, `utca`, `zene`, `idovonal` | pack, 40 × 40 |
| `arrow-right`, `arrow-left`, `arrow-up`, `arrow-down`, `arrow-up-right`, `chevron-down`, `chevron-up`, `close`, `menu`, `play`, `plus`, `minus`, `selected`, `verified`, `zoom-in` | pack, 24 × 24 |
| `house`, `area`, `hungary`, `world` (scope markers), `probable`, `hypothesis` (certainty), `pause` | Lucide, as today |

## Uses

| Place | Icon |
|---|---|
| Primary button, „Teljes idővonal” quick link, story rows, theme cells, article cards, „Kapcsolódó írások” links, internal source links, „A teljes idővonalon”, subnav rows, mobile menu rows, „További témák” rows | `arrow-right` |
| „Témák”, „Háttérírások” quick links | `arrow-down` |
| „A téma elejére” | `arrow-up` |
| „← Teljes idővonal” on theme pages | `arrow-left` |
| External source links, „Írjon nekünk!” | `arrow-up-right` |
| Legend, „Forráskritika és pontosítások”, „Témaváltás” (closed / open) | `chevron-down` / `chevron-up` |
| Mobile menu button: „Menü” / „Bezárás” | `menu` / `close` |
| Image viewer close | `close` |
| Image viewer zoom out / in | `minus` / `plus` |
| Zoom button on evidence images | `zoom-in` |
| „Meghallgatom” | `play`; `pause` while the song plays, as today |
| Current row in the open theme switcher | `selected` |
| Certainty „Igazolt” | `verified` |
| Theme cells, „További témák” rows | the theme's own icon |
| Full-timeline cell | `idovonal` |
| Music cards | `zene` |
