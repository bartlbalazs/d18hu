# Quickstart: validating the still era bar and the jump-free scale

## Prerequisites

```bash
export PATH="$HOME/.nvm/versions/node/v22.23.2/bin:$PATH"
corepack pnpm install --frozen-lockfile
```

The browser checks use the scratch puppeteer scripts with `/snap/bin/chromium`, run against `dist` served on 127.0.0.1:4380.

## 1. Automated checks

```bash
corepack pnpm test
corepack pnpm check
corepack pnpm build:draft && corepack pnpm test:site
corepack pnpm build:release && corepack pnpm test:site
```

**Expected**: everything passes, including the new markup checks of [contracts/page-markup.md](contracts/page-markup.md): the band's `id`, four back links, and no sticky band.

## 2. No jump from the header slider (SC-001)

Run `jump.mjs` at 390, 1000 and 1280 px. It changes the header slider by input event, by arrow keys and by clicking each label, from scroll positions 0 and 300.

**Expected**: every `scrollY` difference is 0 ± 2 px. Before the fix it was up to 4393 px.

## 3. The floating panel still keeps the reader's place (FR-002)

At 1280 px, scroll into the middle of 1914–1938 and change the floating panel's slider. At 390 px, do the same with the round button.

**Expected**: the event at the top stays in view, as before.

## 4. Era band and era links (SC-002, SC-003)

At 1280 px and 390 px:

1. Scroll 1000 px. **Expected**: the band is off screen.
2. Click each era cell. **Expected**: the opener's top is 0–24 px below the site header.
3. At each opener, follow „Korszakok ↑” and then pick another era. **Expected**: two actions; after the first, the band is at the top and Tab reaches „1873–1913” (SC-005).

## 5. Floating panel never overlaps (SC-004)

At 1100, 1280 and 1920 px, scroll through the page in 400 px steps.

**Expected**: while the panel is visible, it never intersects `.era-nav`, `.era-opener` or event text.

## 6. Regression walk

- Run `overflow14.mjs`. **Expected**: no horizontal overflow at 320–1280 px.
- Run `walk-4380.mjs`. **Expected**: the old-link arrivals land on hidden events.
- Run `tabwalk.mjs`. **Expected**: every new link has a focus ring and is at least 44 px.
- Without JavaScript. **Expected**: the band links and the back links jump, and every event shows.
- Print preview. **Expected**: the band appears once, in place.
- Take a screenshot at 2709 px wide, matching the owner's screenshot. **Expected**: no band in view after scrolling, and the panel is clear.
