import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse as parseYaml } from 'yaml';
import type { TimelineEvent } from '../../src/lib/editorial/assemble.ts';
import {
  eventEditorialSchema,
  themesEditorialSchema,
  type EventThemeSlug,
  type ThemesEditorial,
} from '../../src/lib/editorial/schema.ts';
import { buildThemes, targetHref, ThemesDataError, type ThemeInput } from '../../src/lib/themes/build.ts';
import type { MusicEntry } from '../../src/lib/timeline/music.ts';
import type { EraId } from '../../src/lib/timeline/types.ts';

const themesYaml = parseYaml(readFileSync('editorial/themes.yaml', 'utf8'));
const eventThemes: EventThemeSlug[] = ['epites', 'haboru', 'bunugyek', 'sport-tudomany', 'reklamok', 'utca'];

function event(id: string, era: EraId, themes: EventThemeSlug[]): TimelineEvent {
  return { id, era, themes } as TimelineEvent;
}

function song(anchor: string, year: number, era: EraId): MusicEntry {
  return { kind: 'music', anchor, year, era } as MusicEntry;
}

/** Every theme has an event, and every target in the real themes.yaml resolves. */
function baseEvents(): TimelineEvent[] {
  return [
    event('1903-dec-17-a-wright-testverek-vegrehajtjak', '1873-1913', ['sport-tudomany']),
    event('1904-jul-1-jul-10-nyoma-vesz-budapesten-tarcsai', '1873-1913', ['bunugyek', 'sport-tudomany']),
    event('1912-epites', '1873-1913', ['epites', 'reklamok']),
    event('1924-jul-26-a-parizsi-olimpia-tandemversenyeben', '1914-1938', ['sport-tudomany']),
    event('1929-utca', '1914-1938', ['utca']),
    event('1945-jan-15-vagy-17-denes-mari-visszaemlekezese-szerint', '1939-1945', ['haboru']),
    event('1945-jan-15-vagy-17-nehany-oraval-kesobb-denes-mari-emlekezese-szerint', '1939-1945', ['haboru']),
    event('1947-jun-30-a-moszkvai-radio-hadifogoly', '1946-1968', ['haboru']),
    event('1950-untagged', '1946-1968', []),
  ];
}

function input(change: (editorial: ThemesEditorial) => void = () => {}): ThemeInput<{ id: string }> {
  const editorial = themesEditorialSchema.parse(structuredClone(themesYaml));
  change(editorial);
  return {
    editorial,
    events: baseEvents(),
    music: [song('zene-1968-illes', 1968, '1946-1968'), song('zene-1901-oszi-rozsa', 1901, '1873-1913')],
    figuresByPage: { epulet: [{ id: 'kep-5a' }] },
    articleSource: (page) => (page === 'epulet' ? '<h2 id="mellinger">' : '<h3 id="petrovits-robert">'),
  };
}

function problemsOf(build: () => unknown): string {
  try {
    build();
  } catch (error) {
    expect(error).toBeInstanceOf(ThemesDataError);
    return (error as Error).message;
  }
  throw new Error('expected a ThemesDataError');
}

describe('themes.yaml schema', () => {
  it('accepts the shipped file', () => {
    expect(() => themesEditorialSchema.parse(themesYaml)).not.toThrow();
  });

  it('rejects unknown keys anywhere', () => {
    expect(() => themesEditorialSchema.parse({ ...themesYaml, extra: 1 })).toThrow();
    const themes = structuredClone(themesYaml);
    themes.themes[0].color = 'red';
    expect(() => themesEditorialSchema.parse(themes)).toThrow();
  });

  it('needs exactly five featured stories', () => {
    expect(() => themesEditorialSchema.parse({ ...themesYaml, featured: themesYaml.featured.slice(1) })).toThrow();
  });

  it('needs one or two distinct related pages and two distinct related themes', () => {
    for (const relatedPages of [[], ['lakok', 'lakok'], ['lakok', 'epulet', 'nevado'], ['idovonal']]) {
      const themes = structuredClone(themesYaml);
      themes.themes[0].relatedPages = relatedPages;
      expect(() => themesEditorialSchema.parse(themes)).toThrow();
    }
    for (const relatedThemes of [['utca'], ['utca', 'utca'], ['utca', 'zene', 'haboru']]) {
      const themes = structuredClone(themesYaml);
      themes.themes[0].relatedThemes = relatedThemes;
      expect(() => themesEditorialSchema.parse(themes)).toThrow();
    }
  });

  it('only lets the opening point at an article', () => {
    const themes = structuredClone(themesYaml);
    themes.opening.target = themesYaml.featured[1].target;
    expect(() => themesEditorialSchema.parse(themes)).toThrow();
  });

  it('rejects blank text', () => {
    for (const field of ['title', 'shortLabel', 'teaser', 'intro']) {
      const themes = structuredClone(themesYaml);
      themes.themes[2][field] = '   ';
      expect(() => themesEditorialSchema.parse(themes)).toThrow();
    }
  });
});

describe('event themes field', () => {
  it('accepts distinct event themes', () => {
    expect(eventEditorialSchema.parse({ themes: ['bunugyek', 'sport-tudomany'] }).themes).toEqual([
      'bunugyek',
      'sport-tudomany',
    ]);
  });

  it.each([[[]], [['zene']], [['tortenelem']], [['utca', 'utca']]])('rejects %j', (themes) => {
    expect(() => eventEditorialSchema.parse({ themes })).toThrow();
  });
});

describe('buildThemes', () => {
  it('builds seven themes in file order with items in timeline order', () => {
    const { themes, subnav } = buildThemes(input());
    expect(themes.map((theme) => theme.slug)).toEqual([...eventThemes, 'zene']);
    const ids = (slug: string) => themes.find((theme) => theme.slug === slug)!.items.map((item) => ('id' in item ? item.id : item.anchor));
    expect(ids('bunugyek')).toEqual(['1904-jul-1-jul-10-nyoma-vesz-budapesten-tarcsai']);
    expect(ids('sport-tudomany')).toContain('1904-jul-1-jul-10-nyoma-vesz-budapesten-tarcsai');
    expect(ids('haboru').slice(0, 2)).toEqual([
      '1945-jan-15-vagy-17-denes-mari-visszaemlekezese-szerint',
      '1945-jan-15-vagy-17-nehany-oraval-kesobb-denes-mari-emlekezese-szerint',
    ]);
    expect(ids('zene')).toEqual(['zene-1901-oszi-rozsa', 'zene-1968-illes']);
    expect(themes.find((theme) => theme.slug === 'haboru')!.eras).toEqual(['1939-1945', '1946-1968']);
    expect(subnav.map((entry) => entry.href)).toEqual([
      '/idovonal/',
      ...[...eventThemes, 'zene'].map((slug) => `/idovonal/${slug}/`),
    ]);
  });

  it('turns targets into addresses', () => {
    expect(targetHref({ kind: 'article', page: 'lakok', fragment: 'petrovits-robert' })).toBe('/lakok/#petrovits-robert');
    expect(targetHref({ kind: 'event', id: 'x', theme: 'haboru' })).toBe('/idovonal/haboru/#x');
    expect(targetHref({ kind: 'song', anchor: 'zene-1901-a' })).toBe('/idovonal/zene/#zene-1901-a');
    const { opening, featured, articles } = buildThemes(input());
    expect(opening.href).toBe('/epulet/#mellinger');
    expect(opening.figure).toEqual({ id: 'kep-5a' });
    expect(featured[1].href).toBe('/idovonal/bunugyek/#1904-jul-1-jul-10-nyoma-vesz-budapesten-tarcsai');
    expect(articles.map((article) => article.href)).toEqual(['/epulet/', '/epitok/', '/lakok/', '/nevado/']);
  });

  it('renders the teaser as HTML and as plain text', () => {
    const zene = buildThemes(input()).themes.find((theme) => theme.slug === 'zene')!;
    expect(zene.teaserHtml).toContain('<em>Őszi rózsa</em>');
    expect(zene.teaserText).toBe('Az Őszi rózsa és az Illés között egy egész város zenei ízlése változott meg.');
  });

  it('needs every theme exactly once', () => {
    expect(problemsOf(() => buildThemes(input((e) => e.themes.pop())))).toMatch(/zene must appear exactly once, found 0/);
    expect(problemsOf(() => buildThemes(input((e) => e.themes.push(e.themes[0]))))).toMatch(/epites must appear exactly once, found 2/);
  });

  it('rejects a theme related to itself', () => {
    const message = problemsOf(() => buildThemes(input((e) => (e.themes[0].relatedThemes = ['epites', 'utca']))));
    expect(message).toMatch(/themes\[1\] \(epites\)\.relatedThemes: must not name the theme itself/);
  });

  it('rejects a theme without events or songs', () => {
    const data = input();
    data.events = data.events.filter((item) => !item.themes.includes('utca'));
    expect(problemsOf(() => buildThemes(data))).toMatch(/\(utca\): has no events/);
    const noSongs = input();
    noSongs.music = [];
    expect(problemsOf(() => buildThemes(noSongs))).toMatch(/\(zene\): has no songs/);
  });

  it('needs the four background articles exactly once', () => {
    expect(problemsOf(() => buildThemes(input((e) => (e.articles[3].page = 'epulet'))))).toMatch(/nevado must appear exactly once, found 0/);
  });

  it('rejects a missing article anchor and a missing figure', () => {
    expect(problemsOf(() => buildThemes(input((e) => (e.featured[0].target = { kind: 'article', page: 'lakok', fragment: 'nincs' })))))
      .toMatch(/featured\[1\]\.target: src\/pages\/lakok\/index\.astro has no id="nincs"/);
    expect(problemsOf(() => buildThemes(input((e) => (e.opening.figure = 'kep-99')))))
      .toMatch(/opening\.figure: epulet has no figure with the id kep-99/);
  });

  it('rejects an event target that is missing or not in the stated theme', () => {
    expect(problemsOf(() => buildThemes(input((e) => (e.featured[1].target = { kind: 'event', id: 'nincs', theme: 'haboru' })))))
      .toMatch(/no event has the id nincs/);
    const wrongTheme = { kind: 'event' as const, id: '1904-jul-1-jul-10-nyoma-vesz-budapesten-tarcsai', theme: 'haboru' as const };
    expect(problemsOf(() => buildThemes(input((e) => (e.featured[1].target = wrongTheme)))))
      .toMatch(/is not tagged with the theme haboru/);
  });

  it('rejects a missing song and a repeated featured address', () => {
    expect(problemsOf(() => buildThemes(input((e) => (e.featured[1].target = { kind: 'song', anchor: 'zene-1900-x' })))))
      .toMatch(/no song has the anchor zene-1900-x/);
    expect(problemsOf(() => buildThemes(input((e) => (e.featured[4].target = e.featured[3].target)))))
      .toMatch(/is linked more than once/);
  });

  it('rejects Markdown that is not one inline paragraph', () => {
    expect(problemsOf(() => buildThemes(input((e) => (e.themes[1].intro = 'Első.\n\nMásodik.')))))
      .toMatch(/themes\[2\] \(haboru\)\.intro: must be a single paragraph/);
  });
});
