# Data Model: Visual design from the graphic implementation guide

This feature adds no editorial data. The entities below are build-time design inputs.

## Icon

One line drawing from the owner's pack `D18-ikonok-v5`, stored as `src/icons/<id>.svg`.

| Field | Value | Rule |
|---|---|---|
| `id` | file name without `.svg` | lower-case kebab case; unique |
| `viewBox` | `0 0 40 40` (theme, timeline) or `0 0 24 24` (control) | taken from the file, never changed |
| `stroke` | `currentColor` | required, so the icon takes the text colour |
| `role` | `theme`, `timeline` or `control` | from `icons.json` `group` |

Validation:

- Every theme slug in `editorial/themes.yaml` has an icon with the same id. That covers the six event themes and `zene`.
- The full timeline cell uses `idovonal`.
- Every id the code asks for exists. A missing id fails the build through the unit test and the typed map in `icons.ts`.
- `cursor` is not copied.

Relationships:

- A theme has exactly one icon, matched by `slug === id`.
- A control icon can be used by many components (see [contracts/icons.md](contracts/icons.md)).

## Design token

A named CSS custom property in `src/styles/tokens.css`. The values are listed in [contracts/design-tokens.md](contracts/design-tokens.md).

| Field | Rule |
|---|---|
| `name` | `--d18-*` or `--font-*` or `--step-*` |
| `value` | a colour, a font stack or a `clamp()` length |
| `source` | a guide note (7A, 7B, …) or „inherited” |

Validation: every text and background pair in use reaches WCAG AA (4.5:1 for body text, 3:1 for large text and UI outlines).

## Scale control state

There is no new state. The current scope stays the one value `html[data-scope]` (`house`, `area`, `hungary` or `world`), set by the inline script and changed only by `timeline-scope.ts`.

| Control | Where | Reflects the scope | Changes the scope |
|---|---|---|---|
| Inline scale | `/idovonal/` header | yes, value and bold label | yes |
| Floating scale | popover from the round button | yes | yes |
| Direct arrival | `/idovonal/#<id>` | widens it without saving | no stored change |

State rule: after any change, every `.scope__range` holds the index of `html[data-scope]` and its matching `aria-valuetext`. The saved preference is written once per user change, and only with consent, as today.
