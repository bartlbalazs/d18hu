// Progressive enhancement only: without JS, each preview is a plain link to the local full-size image.
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import closeIcon from '../icons/close.svg?raw';
import minusIcon from '../icons/minus.svg?raw';
import plusIcon from '../icons/plus.svg?raw';
import { decorativeIcon } from '../lib/icon-markup.ts';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ZOOM_STEP = 1.5;

// Every figure is its own gallery, so a single image never shows previous/next controls.
// The viewer follows guide 6D: the event date and „Bezárás” on top, the caption and − / + below.
const lightbox = new PhotoSwipeLightbox({
  gallery: '.evidence',
  children: 'a[data-pswp-width]',
  pswpModule: () => import('./photoswipe-core.ts'),
  showHideAnimationType: reducedMotion ? 'none' : 'fade',
  bgOpacity: 0.96,
  zoom: false,
  closeTitle: 'Bezárás (Esc)',
  closeSVG: `<span class="pswp__close-label">Bezárás</span>${decorativeIcon(closeIcon, 'close')}`,
  arrowPrevTitle: 'Előző',
  arrowNextTitle: 'Következő',
  errorMsg: 'A kép nem tölthető be.',
});

type Viewer = NonNullable<typeof lightbox.pswp>;

const openerOf = (pswp: Viewer) => pswp.currSlide?.data.element;

const captionParts = (opener: HTMLElement | undefined) => {
  const figcaption = opener?.closest('figure')?.querySelector('figcaption');
  const credit = figcaption?.querySelector('.evidence__credit')?.textContent?.trim() ?? '';
  const title = [...(figcaption?.childNodes ?? [])]
    .filter((node) => !(node instanceof Element && node.matches('.evidence__label, .evidence__credit')))
    .map((node) => node.textContent)
    .join('')
    .trim();
  return { title, credit };
};

const zoomBy = (pswp: Viewer, factor: number) => {
  const slide = pswp.currSlide;
  if (slide) slide.zoomTo(slide.currZoomLevel * factor, undefined, reducedMotion ? 0 : 250);
};

lightbox.on('uiRegister', () => {
  const pswp = lightbox.pswp!;

  pswp.ui?.registerElement({
    name: 'd18-date',
    appendTo: 'bar',
    order: 5,
    onInit: (element, viewer) => {
      viewer.on('change', () => {
        element.textContent = openerOf(viewer)?.closest('.event')?.querySelector('.event__date')?.textContent?.trim() ?? '';
      });
    },
  });

  pswp.ui?.registerElement({
    name: 'd18-caption',
    appendTo: 'root',
    onInit: (element, viewer) => {
      const title = document.createElement('p');
      const credit = document.createElement('p');
      title.className = 'pswp__d18-caption-title';
      credit.className = 'pswp__d18-caption-credit';
      element.append(title, credit);
      viewer.on('change', () => {
        const parts = captionParts(openerOf(viewer));
        title.textContent = parts.title;
        credit.textContent = parts.credit;
        credit.hidden = parts.credit === '';
      });
    },
  });

  pswp.ui?.registerElement({
    name: 'd18-zoom-out',
    appendTo: 'root',
    isButton: true,
    ariaLabel: 'Kicsinyítés',
    title: 'Kicsinyítés',
    html: decorativeIcon(minusIcon, 'minus'),
    onClick: (_event, _element, viewer) => zoomBy(viewer, 1 / ZOOM_STEP),
  });

  pswp.ui?.registerElement({
    name: 'd18-zoom-in',
    appendTo: 'root',
    isButton: true,
    ariaLabel: 'Nagyítás',
    title: 'Nagyítás',
    html: decorativeIcon(plusIcon, 'plus'),
    onClick: (_event, _element, viewer) => zoomBy(viewer, ZOOM_STEP),
  });
});

lightbox.init();
