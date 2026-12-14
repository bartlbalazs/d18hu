import type { TimelineEvent } from '../editorial/assemble.ts';
import {
  THEME_SLUGS,
  type EventThemeSlug,
  type ThemeSlug,
  type ThemesEditorial,
  type ThemeTarget,
} from '../editorial/schema.ts';
import { ARTICLE_PAGES, globalPage, type ArticlePage } from '../nav/pages.ts';
import { inlineMarkdownToText, renderInlineMarkdown } from '../timeline/inline-html.ts';
import type { MusicEntry } from '../timeline/music.ts';
import { ERA_IDS, type EraId } from '../timeline/types.ts';

export const THEMES_EDITORIAL_PATH = 'editorial/themes.yaml';
export const FULL_TIMELINE_HREF = '/idovonal/';

type ThemeBase = {
  slug: ThemeSlug;
  title: string;
  shortLabel: string;
  teaserHtml: string;
  /** The teaser without markup, used as the page's meta description. */
  teaserText: string;
  introHtml: string;
  relatedPages: ArticlePage[];
  relatedThemes: ThemeSlug[];
  href: string;
  /** The eras that occur among the items, in order; the page labels them only when there are two or more. */
  eras: EraId[];
  count: number;
};

export type EventTheme = ThemeBase & { kind: 'events'; slug: EventThemeSlug; items: TimelineEvent[] };
export type MusicTheme = ThemeBase & { kind: 'music'; slug: 'zene'; items: MusicEntry[] };
export type Theme = EventTheme | MusicTheme;

/** One link of the local menu „Az idővonal témái”: the full timeline, then the themes. */
export type SubnavEntry = { key: 'idovonal' | ThemeSlug; label: string; href: string };

export type Opening<Figure> = {
  kicker: string;
  title: string;
  teaserHtml: string;
  linkLabel: string;
  href: string;
  figure: Figure;
  figureCaption: string;
};

export type FeaturedStory = { kicker: string; title: string; href: string };
export type BackgroundArticle = { page: ArticlePage; title: string; href: string; teaser: string };

export type ThemeData<Figure> = {
  themes: Theme[];
  subnav: SubnavEntry[];
  opening: Opening<Figure>;
  featured: FeaturedStory[];
  articles: BackgroundArticle[];
};

export type ThemeInput<Figure extends { id?: string }> = {
  editorial: ThemesEditorial;
  /** All events, in full-timeline order. */
  events: TimelineEvent[];
  music: MusicEntry[];
  /** The figures of each article page, to resolve the opening's figure id. */
  figuresByPage: Partial<Record<ArticlePage, Figure[]>>;
  /** The source of src/pages/<page>/index.astro, to check that an article anchor exists. */
  articleSource: (page: ArticlePage) => string;
};

export class ThemesDataError extends Error {
  constructor(problems: string[]) {
    super(`${THEMES_EDITORIAL_PATH} has problems:\n  ${problems.join('\n  ')}`);
    this.name = 'ThemesDataError';
  }
}

export function themeHref(slug: ThemeSlug): string {
  return `${FULL_TIMELINE_HREF}${slug}/`;
}

export function targetHref(target: ThemeTarget): string {
  switch (target.kind) {
    case 'article':
      return `${globalPage(target.page).href}#${target.fragment}`;
    case 'event':
      return `${themeHref(target.theme)}#${target.id}`;
    case 'song':
      return `${themeHref('zene')}#${target.anchor}`;
  }
}

/** Builds the theme pages, the home page's links and their checks; every problem stops the build. */
export function buildThemes<Figure extends { id?: string }>(input: ThemeInput<Figure>): ThemeData<Figure> {
  const { editorial, events, music } = input;
  const problems: string[] = [];
  const eventsById = new Map(events.map((event) => [event.id, event]));
  const songAnchors = new Set(music.map((entry) => entry.anchor));
  const sources = new Map<ArticlePage, string>();
  const articleHasAnchor = (page: ArticlePage, fragment: string) => {
    if (!sources.has(page)) sources.set(page, input.articleSource(page));
    return sources.get(page)!.includes(`id="${fragment}"`);
  };

  const render = (text: string, where: string) => {
    try {
      return { html: renderInlineMarkdown(text), text: inlineMarkdownToText(text) };
    } catch (error) {
      problems.push(`${where}: ${(error as Error).message}`);
      return { html: '', text: '' };
    }
  };

  const checkTarget = (target: ThemeTarget, where: string) => {
    if (target.kind === 'article' && !articleHasAnchor(target.page, target.fragment)) {
      problems.push(`${where}: src/pages/${target.page}/index.astro has no id="${target.fragment}"`);
    }
    if (target.kind === 'event') {
      const event = eventsById.get(target.id);
      if (!event) problems.push(`${where}: no event has the id ${target.id}`);
      else if (!event.themes.includes(target.theme)) {
        problems.push(`${where}: event ${target.id} is not tagged with the theme ${target.theme}`);
      }
    }
    if (target.kind === 'song' && !songAnchors.has(target.anchor)) {
      problems.push(`${where}: no song has the anchor ${target.anchor}`);
    }
  };

  const slugs = editorial.themes.map((theme) => theme.slug);
  for (const slug of THEME_SLUGS) {
    const count = slugs.filter((item) => item === slug).length;
    if (count !== 1) problems.push(`themes: ${slug} must appear exactly once, found ${count} times`);
  }

  const songsInOrder = [...music].sort((a, b) => a.year - b.year);
  const themes = editorial.themes.map((entry, index): Theme => {
    const where = `themes[${index + 1}] (${entry.slug})`;
    if (entry.relatedThemes.includes(entry.slug)) problems.push(`${where}.relatedThemes: must not name the theme itself`);
    const teaser = render(entry.teaser, `${where}.teaser`);
    const intro = render(entry.intro, `${where}.intro`);
    const items = entry.slug === 'zene' ? songsInOrder : events.filter((event) => event.themes.includes(entry.slug as EventThemeSlug));
    if (items.length === 0) problems.push(`${where}: has no ${entry.slug === 'zene' ? 'songs' : 'events'}`);
    const base = {
      title: entry.title,
      shortLabel: entry.shortLabel,
      teaserHtml: teaser.html,
      teaserText: teaser.text,
      introHtml: intro.html,
      relatedPages: entry.relatedPages,
      relatedThemes: entry.relatedThemes,
      href: themeHref(entry.slug),
      eras: ERA_IDS.filter((era) => items.some((item) => item.era === era)),
      count: items.length,
    };
    return entry.slug === 'zene'
      ? { ...base, kind: 'music', slug: 'zene', items: songsInOrder }
      : { ...base, kind: 'events', slug: entry.slug, items: items as TimelineEvent[] };
  });

  const { opening: openingEntry } = editorial;
  checkTarget(openingEntry.target, 'opening.target');
  const figure = input.figuresByPage[openingEntry.target.page]?.find((item) => item.id === openingEntry.figure);
  if (!figure) problems.push(`opening.figure: ${openingEntry.target.page} has no figure with the id ${openingEntry.figure}`);
  const openingTeaser = render(openingEntry.teaser, 'opening.teaser');

  const featured = editorial.featured.map((entry, index): FeaturedStory => {
    checkTarget(entry.target, `featured[${index + 1}].target`);
    return { kicker: entry.kicker, title: entry.title, href: targetHref(entry.target) };
  });

  const featuredHrefs = [targetHref(openingEntry.target), ...featured.map((entry) => entry.href)];
  for (const href of new Set(featuredHrefs)) {
    if (featuredHrefs.filter((item) => item === href).length > 1) problems.push(`featured: ${href} is linked more than once`);
  }

  const articlePages = editorial.articles.map((entry) => entry.page);
  for (const page of ARTICLE_PAGES) {
    const count = articlePages.filter((item) => item === page).length;
    if (count !== 1) problems.push(`articles: ${page} must appear exactly once, found ${count} times`);
  }

  if (problems.length > 0) throw new ThemesDataError(problems);

  return {
    themes,
    subnav: [
      { key: 'idovonal', label: 'Teljes idővonal', href: FULL_TIMELINE_HREF },
      ...themes.map((theme) => ({ key: theme.slug, label: theme.shortLabel, href: theme.href })),
    ],
    opening: {
      kicker: openingEntry.kicker,
      title: openingEntry.title,
      teaserHtml: openingTeaser.html,
      linkLabel: openingEntry.linkLabel,
      href: featuredHrefs[0],
      figure: figure!,
      figureCaption: openingEntry.figureCaption,
    },
    featured,
    articles: editorial.articles.map((entry) => {
      const page = globalPage(entry.page);
      return { page: entry.page, title: page.label, href: page.href, teaser: entry.teaser };
    }),
  };
}
