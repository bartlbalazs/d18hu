import { CircleDot, CircleHelp, Earth, Flag, House, MapPin, Pause } from 'lucide-static';
import { decorativeIcon, iconSymbol } from './icon-markup.ts';
import type { Category, Confidence } from './timeline/types.ts';

// The owner's icon pack (src/icons/README.md); the file name is the id.
const packSources = import.meta.glob<string>('../icons/*.svg', { query: '?raw', import: 'default', eager: true });

export const PACK_ICON_IDS = [
  'arrow-down',
  'arrow-left',
  'arrow-right',
  'arrow-up',
  'arrow-up-right',
  'bunugyek',
  'chevron-down',
  'chevron-up',
  'close',
  'epites',
  'haboru',
  'idovonal',
  'menu',
  'minus',
  'play',
  'plus',
  'reklamok',
  'selected',
  'sport-tudomany',
  'utca',
  'verified',
  'zene',
  'zoom-in',
] as const;

// Lucide only where the pack has no drawing; their stroke is thinned to the pack's in base.css.
const LUCIDE_SOURCES = {
  house: House,
  area: MapPin,
  hungary: Flag,
  world: Earth,
  probable: CircleDot,
  hypothesis: CircleHelp,
  pause: Pause,
} as const;

export type IconId = (typeof PACK_ICON_IDS)[number] | keyof typeof LUCIDE_SOURCES;

function iconSource(id: IconId): string {
  if (id in LUCIDE_SOURCES) return LUCIDE_SOURCES[id as keyof typeof LUCIDE_SOURCES];
  const svg = packSources[`../icons/${id}.svg`];
  if (!svg) throw new Error(`Missing icon: src/icons/${id}.svg`);
  return svg;
}

const rendered = new Map<IconId, string>();

/** Inline SVG markup for an icon: `<svg class="icon" data-icon="<id>" … aria-hidden="true">`. */
export function icon(id: IconId): string {
  let markup = rendered.get(id);
  if (!markup) {
    markup = decorativeIcon(iconSource(id), id);
    rendered.set(id, markup);
  }
  return markup;
}

// The icons repeated on every timeline card. Pages with cards print them once as an in-page sprite
// (iconSprite) and the cards point to it (iconRef): /idovonal/ repeats them hundreds of times, and a full
// drawing each time grew its compressed HTML by over 3 KB (specs/018-visual-design-guide/report.md).
export const SPRITE_ICON_IDS = [
  'arrow-right',
  'arrow-up',
  'arrow-up-right',
  'chevron-down',
  'chevron-up',
  'house',
  'area',
  'hungary',
  'world',
  'verified',
  'probable',
  'hypothesis',
  'zoom-in',
  'zene',
  'play',
  'pause',
] as const satisfies readonly IconId[];

export type SpriteIconId = (typeof SPRITE_ICON_IDS)[number];

/** A reference to the page's sprite; only for pages that print iconSprite(). */
export function iconRef(id: SpriteIconId): string {
  return `<svg class="icon" data-icon="${id}" aria-hidden="true" focusable="false"><use href="#icon-${id}"/></svg>`;
}

/** The hidden sprite with every SPRITE_ICON_IDS symbol, printed once near the top of a page with cards. */
export function iconSprite(): string {
  const symbols = SPRITE_ICON_IDS.map((id) => iconSymbol(iconSource(id), id)).join('');
  return `<svg class="icon-sprite" aria-hidden="true" focusable="false">${symbols}</svg>`;
}

// Shown only on pages with the sprite: the full timeline, theme pages and the music page.
export const CATEGORY_DISPLAY: Record<Category, { label: string; icon: string }> = {
  house: { label: 'A ház', icon: iconRef('house') },
  area: { label: 'Környék', icon: iconRef('area') },
  hungary: { label: 'Magyarország', icon: iconRef('hungary') },
  world: { label: 'Világ', icon: iconRef('world') },
};

export const CONFIDENCE_DISPLAY: Record<NonNullable<Confidence>, { label: string; icon: string; explanation: string }> = {
  verified: {
    label: 'Igazolt',
    icon: iconRef('verified'),
    explanation: 'Az állítás konkrét címét, eseményét vagy képét korabeli dokumentum, közvetlen digitális kép vagy azonosítható első kézből származó tanúságtétel támasztja alá.',
  },
  probable: {
    label: 'Valószínű',
    icon: iconRef('probable'),
    explanation: 'Erős, de közvetett vagy ellenőrzésre szoruló adat.',
  },
  hypothesis: {
    label: 'Feltételezés',
    icon: iconRef('hypothesis'),
    explanation: 'Munkahipotézis vagy egymásnak ellentmondó attribúció.',
  },
};
