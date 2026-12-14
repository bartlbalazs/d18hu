// Marks the era being read in the era bar of the full timeline. Without JS the links still jump; none is marked.
import { currentEraIndex } from '../lib/nav/current-era.ts';

const openers = [...document.querySelectorAll<HTMLElement>('.era-opener[id^="korszak-"]')];
const bar = document.querySelector<HTMLElement>('.era-nav');

if (bar && openers.length > 0) {
  const eraLinks = openers.map((opener) => bar.querySelector<HTMLAnchorElement>(`a[href="#${opener.id}"]`));
  let frameRequested = false;

  const update = () => {
    frameRequested = false;
    // Where an era link scrolls an opener to (below the sticky header, by its scroll margin),
    // with a few pixels of slack because the browser can stop a fraction of a pixel short.
    const readingLine = parseFloat(getComputedStyle(openers[0]).scrollMarginTop) + 8;
    const current = currentEraIndex(
      openers.map((opener) => opener.getBoundingClientRect().top),
      readingLine,
    );
    eraLinks.forEach((link, index) => {
      if (!link) return;
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  const scheduleUpdate = () => {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(update);
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('hashchange', scheduleUpdate);
  window.addEventListener('load', scheduleUpdate);
  scheduleUpdate();
}
