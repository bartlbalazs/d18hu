# Contract: `/idovonal/` markup and behaviour

The output that `tests/site/output.test.ts` and the browser checks hold the page to.

## Era band

```html
<nav class="era-nav" id="korszakok" tabindex="-1" aria-label="Korszakok">
  <ol class="container container--wide era-nav__list">
    <li><a href="#korszak-1873-1913" aria-label="1873–1913: …">1873–1913</a></li>
    … four items, in era order …
  </ol>
</nav>
```

- `id="korszakok"` appears exactly once on the page.
- The band is not `position: sticky` or `fixed` at any width. Its computed `position` is `static`.
- Clicking an era link puts that opener's top 0–24 px below the site header (SC-003).

## Era opener top row

```html
<p class="era-opener__top kicker">
  <span>Első fejezet</span>
  <a class="era-opener__back" href="#korszakok">Korszakok <svg class="icon" data-icon="arrow-up" …></svg></a>
</p>
```

- There are four openers, and each has exactly one `a.era-opener__back[href="#korszakok"]`.
- The link is at least 44 × 44 CSS px and has the focus ring of FR-004 (feature 018).
- After it is followed, the band is at the top below the site header, and the next Tab reaches „1873–1913”.

## Header slider

- Changing `.scope-inline .scope__range` by input, by keyboard or by clicking a `.scope-inline [data-scope-step]` label leaves `window.scrollY` unchanged, within 2 px (SC-001).
- Changing `#ido-latomezo .scope__range` keeps the event being read in view, as before.
