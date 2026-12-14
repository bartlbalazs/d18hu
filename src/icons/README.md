# Icons

Line icons from the owner's icon pack `D18-ikonok-v5` (plan version 5, received on 2026-12-14). These are the
pack's `svg/` variants: they draw with `currentColor`, so they take the colour of the surrounding text.

- 7 theme icons and `idovonal` (the full timeline) are drawn on a 40 × 40 grid with stroke 1.45.
- The controls (arrows, chevrons, close, menu, play, plus, minus, selected, verified, zoom-in) are 24 × 24 with stroke 1.5.
- The pack's `cursor.svg` is left out on purpose: it only illustrates the guide, and the site keeps the browser's pointer.

`src/lib/icons.ts` inlines every file at build time, and the file name is the icon id. To replace an icon,
overwrite the file with the pack's new `svg/` version under the same name. Keep `currentColor` and the `viewBox`.
