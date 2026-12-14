# Contract: old home-page links

## Moved-anchor list

- `baseline/home-anchors.txt` records every `id` in `dist/index.html`, one per line in document order. It is built from the release build of the commit before this feature's first code change (FR-012).
- `src/lib/legacy/moved-anchors.json` is a JSON array of strings: the baseline ids minus the following.
  - Ids shared with every page: `fomenu`, `menu-korszakok`, `menu-oldalak`, `tartalom`, `statisztika`, `statisztika-cim`.
  - `hero-title` (removed with the hero).
  - Any `<x>-cim` whose `<x>` is listed (forwarded by rule).
- The file is frozen. It is never regenerated from current data, so an event re-keyed later still forwards from its old id only if someone adds it on purpose.

Site-test invariants:
- Every listed id, and every `<x>-cim` for a listed card, exists exactly once in `dist/idovonal/index.html`.
- No listed id exists in `dist/index.html`.
- `kiemelt`, `tovabbi-tortenetek`, `temak`, `irasok` and `tartalom` are not listed.

## Forwarder (inline script in the head of `/`)

```text
on start and on hashchange:
  raw = location.hash without "#"; stop if empty
  try id = decodeURIComponent(raw) catch → stop
  known = moved.has(id) or (id ends with "-cim" and moved.has(id minus "-cim"))
  if known: location.replace("/idovonal/" + location.search + location.hash)
```

| Input | Result |
|---|---|
| `/` | stays, no script effect |
| `/#kiemelt`, `/#temak`, `/#irasok`, `/#tartalom` | stays; the browser scrolls to that part |
| `/#ismeretlen` | stays, no error |
| `/#%` | stays, no error (decode fails and is ignored) |
| `/#korszak-1939-1945` | `/idovonal/#korszak-1939-1945` |
| `/?utm_source=x#korszak-1939-1945` | `/idovonal/?utm_source=x#korszak-1939-1945` |
| `/#1903-dec-17-a-wright-testverek-vegrehajtjak` | `/idovonal/#…`, shown at Világ |
| `/#1903-dec-17-a-wright-testverek-vegrehajtjak-cim` | `/idovonal/#…-cim`, shown at Világ |
| `/#zene-1968-amikor-en-meg-kissrac-voltam` | `/idovonal/#…`, at least Környék, nothing plays |
| `/#jelmagyarazat` | `/idovonal/#jelmagyarazat`, legend opens |

`location.replace` leaves no history entry, so Back goes to the page before `/`, and there is no loop.

## Arrival on `/idovonal/` (in `timeline-scope.ts`)

For the target of `location.hash`, on load and on `hashchange`:

1. If the target is inside an `.event` that the current scope hides, set `html[data-scope]` to `narrowestScopeFor(category)` (songs: Környék). Never widen further, and never write `localStorage`.
2. If the target is `#jelmagyarazat` or inside it, open the legend's `details`.
3. Call `scrollIntoView()` with the default behaviour. Smooth scrolling is already off under reduced motion, and the scroll margin clears the header (and, from 940 px, the era bar).
4. Focus `#<card-id>-cim` when the target is a card that has a title; otherwise focus the target. Add `tabindex="-1"` if needed, and use `preventScroll: true`.

A later slider or tick input works and is saved as before.

Theme cards link to `/idovonal/#<id>`. The arrival is the same, so the event's date and title are in view, even if the visitor's saved scope would hide it.
