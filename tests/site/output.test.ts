// Assertions over the built site in dist/ (run after a build: pnpm build:draft && pnpm test:site).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { parse as parseYaml } from 'yaml';
import { musicEditorialSchema } from '../../src/lib/editorial/schema.ts';
import { buildMusicEntries, RECORDING_RELATIONS } from '../../src/lib/timeline/music.ts';
import { parseTimeline } from '../../src/lib/timeline/parse.ts';
import { scopeCounts } from '../../src/lib/timeline/scope.ts';

const read = (path: string) => readFileSync(`dist/${path}`, 'utf8');
const count = (html: string, pattern: RegExp) => (html.match(pattern) ?? []).length;
const jsonLdGraph = (html: string): Record<string, unknown>[] => {
  const block = /<script type="application\/ld\+json">(.*?)<\/script>/s.exec(html)?.[1] ?? '{"@graph":[]}';
  return JSON.parse(block)['@graph'];
};
const jsonLdTypes = (html: string) => jsonLdGraph(html).map((node) => node['@type']);
const navLinks = (html: string, label: string) => {
  const nav = new RegExp(`<nav aria-label="${label}">([\\s\\S]*?)</nav>`).exec(html)?.[1] ?? '';
  return [...nav.matchAll(/href="([^"#]+)"/g)].map((match) => match[1]);
};
/** The full chronology, which moved from the home page to /idovonal/ (specs/017-homepage-theme-timelines). */
const TIMELINE = 'idovonal/index.html';
const THEME_PAGES = ['epites', 'haboru', 'bunugyek', 'sport-tudomany', 'reklamok', 'utca', 'zene'].map((slug) => `idovonal/${slug}/index.html`);
const PAGES = [
  'index.html',
  TIMELINE,
  ...THEME_PAGES,
  'epulet/index.html',
  'epitok/index.html',
  'lakok/index.html',
  'nevado/index.html',
  'impresszum/index.html',
];
const GLOBAL_HREFS = ['/idovonal/', '/epulet/', '/epitok/', '/lakok/', '/nevado/', '/impresszum/'];

describe('built timeline page', () => {
  const html = read(TIMELINE);

  it('contains every event of input/timeline.md exactly once, in source order', () => {
    const { events } = parseTimeline(readFileSync('input/timeline.md', 'utf8'));
    const renderedIds = [...html.matchAll(/data-event-id="([^"]+)"/g)].map((match) => match[1]);
    expect(renderedIds).toEqual(events.map((event) => event.id));
    for (const category of ['house', 'area', 'hungary', 'world']) {
      const expected = events.filter((event) => event.category === category).length;
      // Events only: music cards also carry data-category="area" for the scope slider, but no data-era.
      expect(count(html, new RegExp(`data-era="[^"]+"\\s+data-category="${category}"`, 'g'))).toBe(expected);
    }
    expect(count(html, /class="confidence"/g)).toBe(events.filter((event) => event.confidence).length);
  });

  it('links each source page at most once per event', () => {
    for (const [event] of html.matchAll(/<li class="event[\s\S]*?<\/li>/g)) {
      const links = [...event.matchAll(/href="(https:\/\/[^"]+)"/g)].map((match) => match[1]);
      expect(links).toEqual([...new Set(links)]);
    }
  });

  it('does not repeat event titles at the start of descriptions or captions', () => {
    const { events } = parseTimeline(readFileSync('input/timeline.md', 'utf8'));
    const editorial = parseYaml(readFileSync('editorial/events.yaml', 'utf8'));
    const words = (value: string) => (value.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(' ');
    for (const event of events) {
      const metadata = editorial[event.id];
      const title = words(metadata.title);
      expect(words(event.descriptionText).startsWith(title), event.id).toBe(false);
      if (metadata.image) {
        expect(words(metadata.image.caption).startsWith(title), event.id).toBe(false);
      }
    }
  });

  it('has four era openers and working anchor targets for every era link', () => {
    expect(count(html, /class="era-opener era-opener--\d"/g)).toBe(4);
    for (const era of ['1873-1913', '1914-1938', '1939-1945', '1946-1968']) {
      expect(html).toContain(`id="korszak-${era}"`);
      expect(html).toContain(`id="esemenyek-${era}"`);
      expect(html).toContain(`href="#korszak-${era}"`);
    }
  });

  it('shows figures with visible captions and only local image files', () => {
    const { events } = parseTimeline(readFileSync('input/timeline.md', 'utf8'));
    const figures = events.filter((event) => event.originalImageUrl).length;
    expect(count(html, /<figure class="evidence/g)).toBe(figures);
    expect(count(html, /<figcaption>/g)).toBe(figures);
    expect(html).not.toMatch(/<(img|source)[^>]+(src|srcset)="https?:/);
    expect(html).not.toMatch(/data-pswp-width[^>]*href="https?:/);
    for (const match of html.matchAll(/href="([^"]+)"\s+data-pswp-width/g)) {
      expect(existsSync(`dist${match[1]}`)).toBe(true);
    }
  });

  it('never renders empty elements for "—" values or internal research references', () => {
    expect(html).not.toContain('>—<');
    expect(html).not.toMatch(/class="event__sources">\s*<span class="visually-hidden">Forrás:<\/span>\s*<\/p>/);
    expect(html).not.toMatch(/kutatási blokk|blokk-PDF/i);
    expect(html).not.toMatch(/href="(?!https?:)[^"]*\.pdf"/);
    expect(html).not.toContain('Cikkötlet');
  });

  it('keeps uncertain date labels verbatim', () => {
    expect(html).toContain('1945. jan. 15. <strong>vagy</strong> 17.');
    expect(html).toContain('1945 után, pontos év nélkül');
  });

  it('has valid, parseable structured data', () => {
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
    expect(blocks).toHaveLength(1);
    const data = JSON.parse(blocks[0][1]);
    const types = data['@graph'].map((node: { '@type': string }) => node['@type']);
    expect(types).toEqual(expect.arrayContaining(['WebSite', 'BreadcrumbList', 'ApartmentComplex', 'ImageObject']));
    const building = data['@graph'].find((node: { '@type': string }) => node['@type'] === 'ApartmentComplex');
    expect(building.event.length).toBeGreaterThan(0);
    expect(building.event.every((event: { startDate?: string }) => event.startDate)).toBe(true);
  });
});

describe('home page', () => {
  const html = read('index.html');
  const main = /<main[^>]*>([\s\S]*?)<\/main>/.exec(html)?.[1] ?? '';
  const section = (id: string) => new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`).exec(main)?.[0] ?? '';

  it('names the house in the h1 and asks the authorship question in the next heading level', () => {
    expect([...main.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((match) => match[1])).toEqual(['Dembinszky <em>utca 18.</em>']);
    expect(section('kiemelt')).toMatch(/<h2[^>]*>Ki tervezte ezt a házat\?<\/h2>/);
    expect(section('kiemelt')).toMatch(/<a class="home-button" href="\/epulet\/#mellinger">A ház születésének története/);
  });

  it('keeps its sections in the planned order', () => {
    const order = ['id="kiemelt"', 'id="tovabbi-tortenetek"', 'id="temak"', 'id="irasok"', 'id="forrasok-cim"'].map((marker) =>
      main.indexOf(marker),
    );
    expect(order.every((position) => position > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    const quick = /<p class="home-quicklinks">([\s\S]*?)<\/p>/.exec(main)?.[1] ?? '';
    expect([...quick.matchAll(/href="([^"]+)"/g)].map((match) => match[1])).toEqual(['/idovonal/', '#temak', '#irasok']);
  });

  it('shows the façade and the whole plan detail with sizes and one caption each', () => {
    const images = [...section('kiemelt').matchAll(/<img[^>]*>/g)].map((match) => match[0]);
    expect(images).toHaveLength(2);
    for (const image of images) expect(image).toMatch(/width="\d+" height="\d+"/);
    expect(images[0]).toContain('fetchpriority="high"');
    expect(images[1]).toContain('alt="Alaprajz alsó széle méretvonalakkal: balra lila keretes bélyegző „Mellinger Arthur építész, Budapest”');
    expect(images[1]).toContain('width="1499" height="647"');
    expect(section('kiemelt')).toContain('Részlet a módosított alaprajzból. Fotó: a szerző');
    expect(section('kiemelt')).toContain('kivágás');
  });

  it('makes each of the five stories one link, and leads its six featured links to six places', () => {
    const items = [...section('tovabbi-tortenetek').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((match) => match[1]);
    expect(items).toHaveLength(5);
    for (const item of items) {
      expect(count(item, /<a[\s>]/g)).toBe(1);
      expect(item.trim()).toMatch(/^<a [^>]*>[\s\S]*<\/a>$/);
    }
    const hrefs = [
      /class="home-button" href="([^"]+)"/.exec(main)?.[1],
      ...[...section('tovabbi-tortenetek').matchAll(/href="([^"]+)"/g)].map((match) => match[1]),
    ];
    expect(new Set(hrefs).size).toBe(6);
    expect(hrefs).toContain('/lakok/#petrovits-robert');
    expect(hrefs).toContain('/idovonal/bunugyek/#1904-jul-1-jul-10-nyoma-vesz-budapesten-tarcsai');
  });

  it('lists the seven themes and the full timeline, and the four articles', () => {
    const themes = [...section('temak').matchAll(/<a class="theme-card[^"]*" href="([^"]+)"/g)].map((match) => match[1]);
    expect(themes).toEqual([
      ...['epites', 'haboru', 'bunugyek', 'sport-tudomany', 'reklamok', 'utca', 'zene'].map((slug) => `/idovonal/${slug}/`),
      '/idovonal/',
    ]);
    const articles = [...section('irasok').matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
    expect(articles).toEqual(['/epulet/', '/epitok/', '/lakok/', '/nevado/']);
    expect(main).toMatch(/<a href="\/impresszum\/">Írjon nekünk!<\/a>/);
  });

  it('loads no timeline, player or image viewer', () => {
    for (const marker of ['class="event', 'id="ido-latomezo"', 'data-music-player', 'class="container timeline-closing"', 'data-pswp-width', 'class="era-nav"']) {
      expect(html, marker).not.toContain(marker);
    }
    expect(html).not.toMatch(/<script[^>]+src="[^"]*(lightbox|photoswipe|music-player|timeline-scope|print-details)/);
  });

  it('drops the year range from the kicker and the footer', () => {
    const footer = /<footer class="site-footer"[\s\S]*?<\/footer>/.exec(html)?.[0] ?? '';
    expect(footer).toContain('Egy erzsébetvárosi bérház története');
    expect(footer).not.toContain('1873');
    expect(section('kiemelt').slice(0, section('kiemelt').indexOf('<h1'))).not.toMatch(/\d{4}/);
  });
});

describe('legacy links', () => {
  const home = read('index.html');
  const timeline = read(TIMELINE);
  const moved: string[] = JSON.parse(readFileSync('src/lib/legacy/moved-anchors.json', 'utf8'));
  const idCount = (html: string, id: string) => count(html, new RegExp(`\\sid="${id}"`, 'g'));
  const forwarder = /<script>(\(function\(\)\{const moved[\s\S]*?)<\/script>/.exec(home)?.[1] ?? '';

  /** Runs the shipped inline script with a stub location; returns where it sent the visitor, if anywhere. */
  const forward = (search: string, hash: string) => {
    let replacedWith: string | undefined;
    const location = { search, hash, replace: (url: string) => (replacedWith = url) };
    runInNewContext(forwarder, { location, addEventListener: () => {}, Set });
    return replacedWith;
  };

  it('lists only targets that moved: each once on /idovonal/, none on /', () => {
    expect(moved.length).toBeGreaterThan(150);
    for (const id of ['kiemelt', 'tovabbi-tortenetek', 'temak', 'irasok', 'tartalom']) expect(moved).not.toContain(id);
    for (const id of moved) {
      expect(idCount(timeline, id), id).toBe(1);
      expect(idCount(home, id), id).toBe(0);
      if (timeline.includes(`data-event-id="${id}"`) || timeline.includes(`data-music-id="${id}"`)) {
        expect(idCount(timeline, `${id}-cim`), `${id}-cim`).toBe(1);
      }
    }
  });

  it('is an inline script in the head of the home page only', () => {
    expect(forwarder).not.toBe('');
    expect(home.indexOf(forwarder)).toBeLessThan(home.indexOf('</head>'));
    for (const page of PAGES.filter((page) => page !== 'index.html')) expect(read(page)).not.toContain('const moved');
  });

  it.each([
    ['', '', undefined],
    ['', '#kiemelt', undefined],
    ['', '#temak', undefined],
    ['', '#irasok', undefined],
    ['', '#tartalom', undefined],
    ['', '#ismeretlen', undefined],
    ['', '#%', undefined],
    ['', '#korszak-1939-1945', '/idovonal/#korszak-1939-1945'],
    ['?utm_source=x', '#korszak-1939-1945', '/idovonal/?utm_source=x#korszak-1939-1945'],
    ['', '#1903-dec-17-a-wright-testverek-vegrehajtjak', '/idovonal/#1903-dec-17-a-wright-testverek-vegrehajtjak'],
    ['', '#1903-dec-17-a-wright-testverek-vegrehajtjak-cim', '/idovonal/#1903-dec-17-a-wright-testverek-vegrehajtjak-cim'],
    ['', '#zene-1968-amikor-en-meg-kissrac-voltam', '/idovonal/#zene-1968-amikor-en-meg-kissrac-voltam'],
    ['', '#jelmagyarazat', '/idovonal/#jelmagyarazat'],
  ])('forwards %s%s to %s', (search, hash, expected) => {
    expect(forward(search, hash)).toBe(expected);
  });
});

describe('theme pages', () => {
  const timeline = read(TIMELINE);
  const EVENT_THEMES = ['epites', 'haboru', 'bunugyek', 'sport-tudomany', 'reklamok', 'utca'];
  const THEMES = [...EVENT_THEMES, 'zene'];
  const page = (slug: string) => read(`idovonal/${slug}/index.html`);
  const eventIds = (html: string) => [...html.matchAll(/data-event-id="([^"]+)"/g)].map((match) => match[1]);
  const songIds = (html: string) => [...html.matchAll(/data-music-id="([^"]+)"/g)].map((match) => match[1]);
  const editorial: Record<string, { themes?: string[] }> = parseYaml(readFileSync('editorial/events.yaml', 'utf8'));
  const timelineIds = eventIds(timeline);

  it('builds the seven theme pages, and the sitemap lists the 14 routes once each', () => {
    for (const slug of THEMES) expect(existsSync(`dist/idovonal/${slug}/index.html`), slug).toBe(true);
    const locs = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
    expect(locs).toHaveLength(14);
    expect(new Set(locs).size).toBe(14);
    expect(locs.every((loc) => !loc.includes('#'))).toBe(true);
    for (const slug of THEMES) expect(locs).toContain(`/idovonal/${slug}/`);
  });

  it.each(EVENT_THEMES)('shows the %s cards in full-timeline order', (slug) => {
    const ids = eventIds(page(slug));
    expect(ids.length).toBeGreaterThan(0);
    expect(ids).toEqual(timelineIds.filter((id) => editorial[id]?.themes?.includes(slug)));
  });

  it('keeps the baseline selection sizes and the razzia pair together', () => {
    expect(EVENT_THEMES.map((slug) => eventIds(page(slug)).length)).toEqual([27, 27, 12, 16, 35, 26]);
    const war = eventIds(page('haboru'));
    const razzia = war.indexOf('1945-jan-15-vagy-17-denes-mari-visszaemlekezese-szerint');
    expect(war[razzia + 1]).toBe('1945-jan-15-vagy-17-nehany-oraval-kesobb-denes-mari-emlekezese-szerint');
    expect(Object.values(editorial).filter((entry) => entry.themes?.length).length).toBe(133);
  });

  it('shows every song on the music page, in full-timeline order, with one player', () => {
    const html = page('zene');
    expect(songIds(html)).toEqual(songIds(timeline));
    expect(songIds(html)).toHaveLength(8);
    expect(count(html, /data-music-player(?=[\s>])/g)).toBe(1);
    expect(html).not.toContain('youtube.com/embed');
  });

  it.each(THEMES)('gives %s its intro, related articles, related themes and the way back', (slug) => {
    const html = page(slug);
    const header = /<header class="container theme-header" id="tema-eleje">([\s\S]*?)<\/header>/.exec(html)?.[1] ?? '';
    expect(header).toMatch(/<p class="theme-header__intro">[^<]/);
    const related = [...header.matchAll(/href="\/(epulet|epitok|lakok|nevado)\/"/g)];
    expect(related.length).toBeGreaterThanOrEqual(1);
    expect(related.length).toBeLessThanOrEqual(2);
    const footer = /<section class="container theme-footer"[\s\S]*?<\/section>/.exec(html)?.[0] ?? '';
    const others = [...footer.matchAll(/class="theme-card" href="\/idovonal\/([^/]+)\/"/g)].map((match) => match[1]);
    expect(others).toHaveLength(2);
    expect(new Set(others).size).toBe(2);
    expect(others).not.toContain(slug);
    expect(footer).toContain('<a href="/idovonal/">Teljes idővonal</a>');
    expect(html).not.toMatch(/<html[^>]*data-scope/);
    expect(html).not.toContain('class="scope');
  });

  it.each([...THEMES, 'idovonal'])('lists the 8 subnav links in order with one current entry (%s)', (slug) => {
    const html = slug === 'idovonal' ? timeline : page(slug);
    const nav = /<nav class="container subnav" aria-label="Az idővonal témái">([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? '';
    const list = /<ol class="subnav__list">([\s\S]*?)<\/ol>/.exec(nav)?.[1] ?? '';
    expect([...list.matchAll(/href="([^"]+)"/g)].map((match) => match[1])).toEqual([
      '/idovonal/',
      ...THEMES.map((theme) => `/idovonal/${theme}/`),
    ]);
    expect(count(nav, /aria-current="page"/g)).toBe(1);
    const current = slug === 'idovonal' ? '/idovonal/' : `/idovonal/${slug}/`;
    expect(nav).toContain(`href="${current}" aria-current="page"`);
    expect(nav.includes('class="subnav__home"')).toBe(slug !== 'idovonal');
  });

  it.each(THEMES)('links each %s card to the same entry on the full timeline', (slug) => {
    const html = page(slug);
    const targets = [...html.matchAll(/<p class="event__more"><a href="\/idovonal\/#([^"]+)">/g)].map((match) => match[1]);
    expect(targets).toEqual(slug === 'zene' ? songIds(html) : eventIds(html));
    for (const id of targets) expect(count(timeline, new RegExp(`\\sid="${id}"`, 'g')), id).toBe(1);
  });

  it.each(THEMES)('keeps one h1 and no skipped heading level on %s', (slug) => {
    const levels = [...page(slug).matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    levels.reduce((previous, level) => {
      expect(level - previous, `h${previous} → h${level}`).toBeLessThanOrEqual(1);
      return level;
    });
  });
});

describe('full timeline page', () => {
  const html = read(TIMELINE);
  const { events } = parseTimeline(readFileSync('input/timeline.md', 'utf8'));
  const songs = musicEditorialSchema.parse(parseYaml(readFileSync('editorial/music.yaml', 'utf8'))).music_timeline.items;
  const htmlFiles = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.html'));

  it('has an era bar with the four eras, and no page links an era of the home page', () => {
    const bar = /<nav class="era-nav" aria-label="Korszakok">([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? '';
    expect([...bar.matchAll(/href="([^"]+)"/g)].map((match) => match[1])).toEqual([
      '#korszak-1873-1913',
      '#korszak-1914-1938',
      '#korszak-1939-1945',
      '#korszak-1946-1968',
    ]);
    for (const file of htmlFiles) expect(read(file), file).not.toContain('href="/#korszak-');
  });

  it('keeps the legend in a closed disclosure under a short visible line', () => {
    const legend = /<section[^>]*aria-label="Jelmagyarázat"[\s\S]*?<\/section>/.exec(html)?.[0] ?? '';
    expect(legend).toContain('<p class="legend__short">Az ikonok a történet léptékét és az állítások bizonyosságát jelzik.</p>');
    const details = /<details[^>]*id="jelmagyarazat"[^>]*>/.exec(legend)?.[0] ?? '';
    expect(details).not.toBe('');
    expect(details).not.toMatch(/\sopen\b/);
    expect(legend).toMatch(/<summary[^>]*><h2 class="legend__title">Jelmagyarázat<\/h2><\/summary>/);
  });

  it('states the size of the collection apart from the current view', () => {
    expect(html).toContain(`<p class="timeline-intro__count">${events.length} esemény és ${songs.length} dal</p>`);
    const view = /<p class="container timeline-view">([\s\S]*?)<\/p>/.exec(html)?.[1] ?? '';
    const spans = Object.fromEntries(
      [...view.matchAll(/<span data-scope-count="(\w+)">([^<]*)<\/span>/g)].map((match) => [match[1], match[2].trim()]),
    );
    const counts = scopeCounts(events);
    expect(spans).toEqual({
      house: `${counts.house} esemény`,
      area: `${counts.area} esemény és ${songs.length} dal`,
      hungary: `${counts.hungary} esemény és ${songs.length} dal`,
      world: `${counts.world} esemény és ${songs.length} dal`,
    });
  });
});

describe('every page', () => {
  for (const page of PAGES) {
    it(`${page} carries the required metadata`, () => {
      const html = read(page);
      expect(html).toContain('<html lang="hu">');
      expect(count(html, /<h1[\s>]/g)).toBe(1);
      const title = /<title>(.*?)<\/title>/.exec(html)?.[1] ?? '';
      expect(title.length).toBeGreaterThan(0);
      expect(title.length).toBeLessThanOrEqual(60);
      const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? '';
      expect(description.length).toBeGreaterThanOrEqual(50);
      expect(description.length).toBeLessThanOrEqual(160);
      for (const tag of ['rel="canonical"', 'og:title', 'og:description', 'og:image', 'og:url', 'og:type', 'og:locale', 'twitter:card']) {
        expect(html).toContain(tag);
      }
      expect(html).toContain('href="/impresszum/"');
      expect(html).toMatch(/\.site-header\{[^}]*position:sticky/);
    });

    it(`${page} lists Idővonal, Épület, Építők, Lakók, Névadó, Impresszum in the menu and the footer`, () => {
      const html = read(page);
      expect(navLinks(html, 'Fő navigáció').filter((href) => href !== '/')).toEqual(GLOBAL_HREFS);
      expect(navLinks(html, 'Lábléc')).toEqual(GLOBAL_HREFS);
    });

    it(`${page} marks at most one current item in each navigation`, () => {
      const html = read(page);
      for (const nav of html.matchAll(/<nav[^>]*>([\s\S]*?)<\/nav>/g)) {
        expect(count(nav[1], /aria-current=/g)).toBeLessThanOrEqual(1);
      }
    });
  }

  it('no longer publishes or links the Írások page', () => {
    expect(existsSync('dist/irasok')).toBe(false);
    const htmlFiles = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.html'));
    for (const file of htmlFiles) expect(read(file)).not.toContain('href="/irasok/"');
    const sitemap = read('sitemap.xml');
    expect(sitemap).toMatch(/\/epulet\/<\/loc>/);
    expect(sitemap).toMatch(/\/epitok\/<\/loc>/);
    expect(sitemap).toMatch(/\/lakok\/<\/loc>/);
    expect(sitemap).toMatch(/\/nevado\/<\/loc>/);
    expect(sitemap).not.toContain('/irasok/');
  });

  // linkinator --check-fragments only checks fragments on the page itself, not on the page a link leads to.
  it('resolves every fragment of a link to another page', () => {
    const htmlFiles = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.html'));
    for (const file of htmlFiles) {
      for (const [, path, fragment] of read(file).matchAll(/href="(\/[^"#]*)#([\w-]+)"/g)) {
        const target = path.endsWith('/') ? `${path.slice(1)}index.html` : path.slice(1);
        expect(read(target).includes(`id="${fragment}"`), `${file} → ${path}#${fragment}`).toBe(true);
      }
    }
  });

  it('publishes sitemap, robots and manifest', () => {
    expect(read('sitemap.xml')).toContain('<loc>');
    expect(read('robots.txt')).toMatch(/User-agent/);
    expect(JSON.parse(read('site.webmanifest')).icons).toHaveLength(2);
  });
});

describe('story pages', () => {
  for (const page of ['epitok/index.html', 'nevado/index.html']) {
    it(`${page} is an article with one eager opening figure and clean source links`, () => {
      const html = read(page);
      expect(html).toContain('<meta property="og:type" content="article"');
      expect(jsonLdTypes(html)).toEqual(expect.arrayContaining(['WebSite', 'BreadcrumbList', 'Article', 'ImageObject']));
      expect(count(html, /<figure class="evidence/g)).toBe(1);
      expect(html).toMatch(/<figure class="evidence[\s\S]*?loading="eager"/);
      expect(html).not.toContain('utm_');
    });
  }

  it('Névadó links every source marker to one of its 13 numbered sources', () => {
    const html = read('nevado/index.html');
    const ids = [...html.matchAll(/id="forras-(\d+)"/g)].map((match) => Number(match[1]));
    expect(ids).toEqual(Array.from({ length: 13 }, (_, index) => index + 1));
    const markers = [...html.matchAll(/href="#forras-(\d+)"/g)].map((match) => Number(match[1]));
    expect(new Set(markers)).toEqual(new Set(ids));
    expect(html).not.toContain('Javasolt nyitókép');
  });
});

describe('Lakók page', () => {
  const html = read('lakok/index.html');

  it('gives the Petrovits heading its own anchor for the home page link', () => {
    expect(count(html, /\sid="petrovits-robert"/g)).toBe(1);
    expect(html).toContain('<h3 id="petrovits-robert">Petrovits Róbert: húsz év távolságából</h3>');
  });

  it('is an article that opens with the credited façade photo after the lead', () => {
    expect(html).toContain('<meta property="og:type" content="article"');
    expect(jsonLdTypes(html)).toEqual(expect.arrayContaining(['WebSite', 'BreadcrumbList', 'Article', 'ImageObject']));
    expect(count(html, /<figure class="evidence/g)).toBe(15);
    expect(html).toMatch(/<figure class="evidence[\s\S]*?loading="eager"/);
    expect(html).toContain('Globetrotter19');
    const lead = html.indexOf('class="story__lead"');
    const figure = html.indexOf('<figure class="evidence');
    const firstBand = html.indexOf('class="story-band');
    expect(lead).toBeLessThan(figure);
    expect(figure).toBeLessThan(firstBand);
  });

  const at = (stem: string) => html.indexOf(`data-stat-image="${stem}"`);
  // Some headings carry an id (e.g. petrovits-robert), so match from the end of the opening tag.
  const heading = (text: string) => html.indexOf(`>${text}</h3>`);
  const band = (id: string) => html.indexOf(`<h2 id="${id}">`);
  const expectBetween = (stem: string, after: number, before: number) => {
    expect(after, `${stem}: heading before it`).toBeGreaterThan(0);
    expect(at(stem), `${stem}: position`).toBeGreaterThan(after);
    expect(at(stem), `${stem}: position`).toBeLessThan(before);
  };
  const pairs = () => [...html.matchAll(/<div class="story-figure-pair">([\s\S]*?)<\/div>/g)].map((match) => match[1]);

  const portraits = {
    armandola: heading('Armandola Aranka: zongoralecke és hangverseny'),
    almassy: heading('Almássy Iza: Mici hercegnő és a cake-walk'),
    kramer: heading('Kramer Lipót A.: fényképnagyító'),
    mautner: heading('Mautner Adolf: fény és géperő egyetlen készülékből'),
    sztankovits: heading('Sztankovits Ödön: térképek és dél-amerikai levelek'),
    szello: heading('Szellő Sándor: mit ér a szépen elmondott vers?'),
    graselly: heading('Graselly Miklós: az iskola és a gazdasági egyesület'),
    petrovits: heading('Petrovits Róbert: húsz év távolságából'),
    takacs: heading('Takács Eberhard Árpád: autóvállalat, telefonkapcsolattal'),
    merenyi: heading('Dr. Merényi József: egy kassai szerkesztőség lehetséges emléke'),
  };

  it('places the portrait images after their paragraphs', () => {
    expectBetween('18-armandola-hangverseny-1902', portraits.armandola, portraits.almassy);
    expectBetween('16-almasi-iza-portre-1900', portraits.almassy, at('17-iza-cake-walk-1903'));
    expectBetween('17-iza-cake-walk-1903', portraits.almassy, portraits.kramer);
    expect(html.slice(at('16-almasi-iza-portre-1900'), at('17-iza-cake-walk-1903'))).toContain('<p>');
    expectBetween('04-mautner-perfector-1899', portraits.mautner, portraits.sztankovits);
    expectBetween('19-szello-cikkkezdet-1900', portraits.szello, at('20-szello-cikkvege-1900'));
    expectBetween('20-szello-cikkvege-1900', portraits.szello, html.indexOf('<p>A ház építtetője, Spitz János Ferencz'));
    expectBetween('21-graselly-lajosmizse-1911', portraits.graselly, portraits.petrovits);
    expectBetween('07-petrovits-1902', portraits.petrovits, at('08-petrovits-1922'));
    expectBetween('08-petrovits-1922', portraits.petrovits, html.indexOf('<p>1922-ben Markovits Ágoston'));
    expectBetween('09-takacs-auto-1922', portraits.takacs, portraits.merenyi);
  });

  it('places the 1944 and 1954 images', () => {
    expectBetween('12-csillagos-hazak-1944', band('csillagos-haz'), band('gepek-1954'));
    const starHouseSection = html.slice(band('csillagos-haz'), band('gepek-1954'));
    expect(count(starHouseSection, /<figure/g)).toBe(1);
    expectBetween('13-gepeszek-1954', band('gepek-1954'), heading('Az 1954-es választói névjegyzék házbeli listája'));
    expectBetween(
      '14-mozigepesz-1954',
      heading('Kovács Jánosné, Ballák Magda: a vetítés mögött'),
      heading('Horváth János: a munka idejének mérője'),
    );
    expectBetween(
      '15-idoelemzes-1949',
      heading('Horváth János: a munka idejének mérője'),
      heading('Lőwy Lipót Pálné, Beer Olga: bedolgozó'),
    );
  });

  it('loads, describes and credits every source image', () => {
    const images = html.match(/<img [^>]*>/g) ?? [];
    expect(images.filter((image) => image.includes('loading="eager"'))).toHaveLength(1);
    for (const image of images.slice(1)) {
      expect(image).toContain('loading="lazy"');
      expect(image).toMatch(/\swidth="\d+"/);
      expect(image).toMatch(/\sheight="\d+"/);
    }
    const figures = [...html.matchAll(/<figure class="evidence[\s\S]*?<\/figure>/g)].map((match) => match[0]);
    for (const figure of figures) {
      expect(figure).toMatch(/alt="[^"]+"/);
      expect(figure).toMatch(/class="evidence__credit">[\s\S]*?<a href="https:\/\//);
    }
    expect(count(html, /eredeti forrás/g)).toBe(14);
    const spares = ['01-armandola-1902', '02-almassy-iza-1902', '03-rothauser-1902', '05-szello-iskola-1914'];
    spares.push('06-spitz-1902', '10-merenyi-1922', '11-adam-szemfedel-1922');
    for (const spare of spares) expect(html).not.toContain(spare);
    expect(jsonLdTypes(html).filter((type) => type === 'ImageObject')).toHaveLength(1);
  });

  it('groups the Szellő and Petrovits clips in labelled pairs', () => {
    const groups = pairs();
    expect(groups).toHaveLength(2);
    for (const group of groups) expect(count(group, /<figure/g)).toBe(2);
    expect(groups[0]).toContain('data-stat-image="19-szello-cikkkezdet-1900"');
    expect(groups[0]).toContain('<span class="evidence__label">Cikkkezdet, 377. oldal</span>');
    expect(groups[0]).toContain('<span class="evidence__label">Zárórész, 379. oldal</span>');
    expect(groups[1]).toContain('data-stat-image="07-petrovits-1902"');
    expect(groups[1]).toContain('data-stat-image="08-petrovits-1922"');
  });

  it('gives the 1944–1945 passage its own section', () => {
    expect(html).toMatch(/<h2[^>]*>1944–1945: csillagos ház<\/h2>/);
  });

  it('links every source marker to one of its 27 numbered sources, and cites each one', () => {
    const ids = [...html.matchAll(/id="forras-(\d+)"/g)].map((match) => Number(match[1]));
    expect(ids).toEqual(Array.from({ length: 27 }, (_, index) => index + 1));
    const markers = [...html.matchAll(/href="#forras-(\d+)"/g)].map((match) => Number(match[1]));
    expect(new Set(markers)).toEqual(new Set(ids));
  });

  it('has clean, relative internal links', () => {
    expect(html).not.toContain('utm_');
    expect(html).not.toContain('<a href="https://www.dembinszky18.hu');
  });

  it('keeps the three name lists closed, labelled with their entry counts', () => {
    const lists = html.match(/<details class="name-list"[^>]*>/g) ?? [];
    expect(lists).toHaveLength(3);
    for (const list of lists) expect(list).not.toMatch(/\sopen[\s=>]/);
    const summaries = [...html.matchAll(/<summary[^>]*>([\s\S]*?)<\/summary>/g)].map((match) => match[1].trim());
    expect(summaries.map((text) => /\((\d+) bejegyzés\)$/.exec(text)?.[1])).toEqual(['67', '35', '107']);
  });

  it('transcribes every row of the three name lists', () => {
    const rowCounts = [...html.matchAll(/<tbody>([\s\S]*?)<\/tbody>/g)].map((match) => count(match[1], /<tr>/g));
    expect(rowCounts).toEqual([67, 35, 107]);
  });

  it('ends with a correction and removal note after the sources', () => {
    expect(html.indexOf('mailto:')).toBeGreaterThan(html.indexOf('id="forras-27"'));
  });
});

describe('impresszum page', () => {
  const html = read('impresszum/index.html');

  it('shows the operator, contact and copyright, and invites corrections', () => {
    expect(html).not.toContain('feltöltés alatt');
    expect(html).toContain('Bartl Balázs');
    expect(html).toContain('szabadon idézhetők');
    expect(count(html, /href="mailto:bartlbalazs@gmail\.com"/g)).toBe(2);
    expect(html).toContain('Ha hibát talál');
  });

  it('names the hosting provider after the contact row', () => {
    const terms = [...html.matchAll(/<dt>([^<]+)<\/dt>/g)].map((match) => match[1]);
    expect(terms.slice(0, 5)).toEqual(['Üzemeltető', 'Szerző', 'Kapcsolat', 'Tárhelyszolgáltató', 'Szerzői jog']);
    expect(html).toContain('Google LLC (Firebase Hosting)');
    expect(html).toContain('1600 Amphitheatre Parkway, Mountain View, CA 94043, Amerikai Egyesült Államok');
    expect(html).toMatch(/<a href="https:\/\/firebase\.google\.com\/support"[^>]*>firebase\.google\.com\/support<\/a>/);
  });

  it('opens with the author introducing the research, before the operator row', () => {
    const afterTitle = /<h1>Impresszum<\/h1>\s*(<[a-z]+)>([^<]*)/.exec(html);
    expect(afterTitle?.[1]).toBe('<p');
    expect(afterTitle?.[2].replace(/\s+/g, ' ').trim()).toBe(
      'A Dembinszky utca 18. történetén keresztül szeretnék megmutatni egy darabot Budapest múltjából. Levéltári iratok, korabeli újságok, fényképek és visszaemlékezések segítségével kutatom, kik építették ezt az erzsébetvárosi bérházat, és kik éltek benne az évtizedek során.',
    );
    expect(html.indexOf('</h1>')).toBeLessThan(html.indexOf('<dt>Üzemeltető</dt>'));
  });

  it('describes where the era bar and the songs now are', () => {
    const text = html.replace(/\s+/g, ' ');
    expect(text).not.toContain('a menüben korszakot');
    expect(text).not.toContain('A nyitóoldal');
    // The statistics paragraph is built only when analytics is on (release builds).
    const withStatistics = text.includes('<dt>Mit mérünk</dt>');
    if (withStatistics) expect(text).toContain('ha a teljes idővonal korszaksávján korszakot választ');
    expect(text).toContain('A teljes idővonal és a zenei oldal dalainál');
    if (withStatistics) expect(text).toContain('A teljes idővonal és a zenei oldal bejegyzéseinél');
  });

  it('describes the operator as the site publisher', () => {
    const publisher = jsonLdGraph(html).find((node) => node['@type'] === 'Person');
    expect(publisher).toMatchObject({ name: 'Bartl Balázs', email: 'mailto:bartlbalazs@gmail.com' });
    const website = jsonLdGraph(read('index.html')).find((node) => node['@type'] === 'WebSite');
    expect(website?.publisher).toEqual({ '@id': publisher?.['@id'] });
  });
});

describe('resident correction note', () => {
  it('separates the contact email from the preceding word', () => {
    const email: string = parseYaml(readFileSync('editorial/site.yaml', 'utf8')).impresszum.contactEmail;
    const note = /<p class="lakok-note">([\s\S]*?)<\/p>/.exec(read('lakok/index.html'))?.[1] ?? '';
    expect(note).toContain(`írjon a <a href="mailto:${email}">${email}</a> címre.`);
  });
});

describe('404 page', () => {
  const html = read('404.html');

  it('is a Hungarian not-found page that links home and stays out of search', () => {
    expect(count(html, /<h1[\s>]/g)).toBe(1);
    expect(html).toMatch(/<h1[^>]*>Az oldal nem található<\/h1>/);
    expect(html).toContain('href="/"');
    expect(html).toContain('name="robots" content="noindex');
    expect(html).not.toContain('rel="canonical"');
    expect(read('sitemap.xml')).not.toContain('404');
  });
});

describe('Épület page', () => {
  const html = read('epulet/index.html');
  const article = /<article[\s\S]*<\/article>/.exec(html)?.[0] ?? '';
  const h2Ids = [...html.matchAll(/<h2 id="([^"]+)"/g)].map((match) => match[1]);
  const sourcesSection = html.slice(html.indexOf('<h2 id="forrasok"'));
  const FIGURE_IDS = ['kep-1', 'kep-2', 'kep-3', 'kep-4', 'kep-5a', 'kep-5b', 'kep-6', 'kep-7', 'kep-8', 'kep-9', 'kep-10', 'kep-11'];

  it('is an article with the twelve sections of the draft and two sub-sections under Mellinger', () => {
    expect(html).toContain('<meta property="og:type" content="article"');
    expect(jsonLdTypes(html)).toEqual(expect.arrayContaining(['WebSite', 'BreadcrumbList', 'Article', 'ImageObject']));
    const articleNode = jsonLdGraph(html).find((node) => node['@type'] === 'Article');
    expect(String(articleNode?.['@id'])).toMatch(/\/epulet\/#article$/);
    expect(h2Ids).toEqual([
      'telek', 'rajzasztal', 'arveres', 'mellinger', 'hasznalatba-vetel', 'erkely',
      'spitz-nev', 'helyreallitas', 'lakasmegosztas', 'gang', 'osszegzes', 'forrasok',
    ]);
    const h3Ids = [...html.matchAll(/<h3 id="([^"]+)"/g)].map((match) => match[1]);
    expect(h3Ids).toEqual(['alaprajz', 'homlokzat']);
    for (const id of h3Ids) {
      expect(html.indexOf(`<h3 id="${id}"`)).toBeGreaterThan(html.indexOf('<h2 id="mellinger"'));
      expect(html.indexOf(`<h3 id="${id}"`)).toBeLessThan(html.indexOf('<h2 id="hasznalatba-vetel"'));
    }
  });

  it('links every source marker to one of its 11 numbered sources, and links other pages relatively', () => {
    const ids = [...html.matchAll(/id="forras-(\d+)"/g)].map((match) => Number(match[1]));
    expect(ids).toEqual(Array.from({ length: 11 }, (_, index) => index + 1));
    const markers = [...html.matchAll(/href="#forras-(\d+)"/g)].map((match) => Number(match[1]));
    expect(new Set(markers)).toEqual(new Set(ids));
    expect(article).toContain('href="/epitok/"');
    expect(article).toContain('href="/lakok/"');
    expect(article).not.toContain('dembinszky18.hu');
    expect(article).not.toContain('utm_');
  });

  it('shows the opening photo after the lead and the twelve document photos, all linked from the sources', () => {
    expect(count(html, /<figure[^>]*class="evidence/g)).toBe(13);
    const lead = html.indexOf('class="story__lead"');
    const opening = html.search(/<figure[^>]*class="evidence/);
    expect(lead).toBeLessThan(opening);
    expect(html.slice(opening, html.indexOf('</figure>', opening))).toContain('loading="eager"');
    expect(count(html, /loading="lazy"/g)).toBe(12);
    const figureIds = [...html.matchAll(/<figure id="([^"]+)"/g)].map((match) => match[1]);
    expect(figureIds).toEqual(FIGURE_IDS);
    expect(count(html, /Fotó: a szerző/g)).toBeGreaterThanOrEqual(12);
    expect(jsonLdTypes(html).filter((type) => type === 'ImageObject')).toHaveLength(13);
    const imageLinks = [...sourcesSection.matchAll(/href="#(kep-[^"]+)"/g)].map((match) => match[1]);
    expect(new Set(imageLinks)).toEqual(new Set(FIGURE_IDS));
  });

  it('sets the periods in the timeline era tones, leaving the lead, closing and sources plain', () => {
    const tones = h2Ids.map((id) => {
      const start = html.lastIndexOf('<section', html.indexOf(`<h2 id="${id}"`));
      const classes = /class="([^"]*)"/.exec(html.slice(start, html.indexOf('>', start)))?.[1] ?? '';
      expect(classes, id).toContain('story-band');
      return Number(/story-band--(\d)/.exec(classes)?.[1] ?? 0);
    });
    expect(tones).toEqual([1, 1, 1, 1, 1, 1, 2, 4, 4, 4, 0, 0]);
    expect(html.search(/<figure[^>]*class="evidence/)).toBeLessThan(html.indexOf('class="story-band'));
  });
});

describe('Épület source images', () => {
  it('carry no camera or location metadata and need no rotation', async () => {
    const directory = 'src/assets/pages/epulet';
    const files = readdirSync(directory);
    expect(files).toHaveLength(12);
    for (const file of files) {
      const metadata = await sharp(`${directory}/${file}`).metadata();
      expect(metadata.exif, file).toBeUndefined();
      expect(metadata.orientation ?? 1, file).toBe(1);
    }
  });
});

describe('one authorship story', () => {
  it('ends the Építők article with a postscript pointing to the Épület findings', () => {
    const html = read('epitok/index.html');
    const article = /<article[\s\S]*<\/article>/.exec(html)?.[0] ?? '';
    const paragraphs = [...article.matchAll(/<p[\s>][\s\S]*?<\/p>/g)].map((match) => match[0]);
    const last = paragraphs.at(-1) ?? '';
    expect(last).toMatch(/^<p class="story__postscript"/);
    expect(last).toContain('href="/epulet/"');
    expect(article.indexOf('class="story__closing"')).toBeLessThan(article.indexOf('class="story__postscript"'));
  });

  it('leaves no timeline text saying the signed plan or the original permit is missing', () => {
    const html = read(TIMELINE);
    for (const phrase of [
      'tervlapja nem került elő',
      'aláírt tervlap nem került elő',
      'valószínű tervező',
      'csak egy későbbi közlésben szerepel',
    ]) {
      expect(html, phrase).not.toContain(phrase);
    }
    for (const id of [
      '1899-maj-18-jovahagyjak-markus-geza-epitkezesenek',
      '1901-apr-20-a-vii-keruleti-eloljarosag',
      '1901-korul-a-megvalosult-haz-modositott',
      '1960-jan-25-ezen-a-napon-hal',
    ]) {
      expect(html, id).toContain(`id="${id}"`);
    }
    expect(html).toContain('href="/epulet/#hasznalatba-vetel"');
  });
});

describe('building milestones on the timeline', () => {
  const html = read(TIMELINE);
  const LAND_REGISTER = 'https://archives.hungaricana.hu/hu/lear/Telekkonyv/31064/view/?image=0&amp;pg=0';
  const milestones = [
    { id: '1899-apr-15-markus-geza-epitesz-megvasarolja', landRegister: true },
    { id: '1899-jul-a-pesti-magyar-kereskedelmi', landRegister: true },
    { id: '1900-szept-29-az-arveresen-spitz-janos', landRegister: true },
    { id: '1901-jul-2-uj-terv-keszul-spitz', landRegister: false },
    { id: '1942-ozv-spitz-janos-ferencne', landRegister: false },
    { id: '1948-helyreallitasi-terv-keszul-az', landRegister: false },
    { id: '1956-aug-22-nehany-hettel-a-forradalom', landRegister: false },
  ];

  for (const { id, landRegister } of milestones) {
    it(`shows ${id} as a house event that links the Épület page`, () => {
      const start = html.indexOf(`id="${id}"`);
      expect(start, id).toBeGreaterThan(0);
      const card = html.slice(start, html.indexOf('</li>', start));
      expect(html.slice(html.lastIndexOf('<li', start), start + 200)).toContain('data-category="house"');
      expect(card).toMatch(/href="\/epulet\/#[a-z-]+"/);
      if (landRegister) expect(card).toContain(LAND_REGISTER);
    });
  }
});

describe('site menu', () => {
  for (const page of [...PAGES, '404.html']) {
    it(`${page} has the Menü popover with the pages and no era links`, () => {
      const html = read(page);
      expect(count(html, /<button[^>]*popovertarget="fomenu"[^>]*>Menü<\/button>/g)).toBe(1);
      expect(html).toMatch(/<div[^>]*id="fomenu"[^>]*popover/);
      expect(html).not.toContain('id="menu-korszakok"');
      const menu = /<div[^>]*id="fomenu"[^>]*>([\s\S]*?)<\/div>/.exec(html)?.[1] ?? '';
      const links = [...menu.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
      expect(links).toEqual(GLOBAL_HREFS);
      expect(menu).not.toContain('aria-current="location"');
    });
  }

  it('marks the current page in the menu', () => {
    expect(read('nevado/index.html')).toMatch(/<a href="\/nevado\/" aria-current="page"/);
    expect(read('lakok/index.html')).toMatch(/<a href="\/lakok\/" aria-current="page"/);
    expect(read('epulet/index.html')).toMatch(/<a href="\/epulet\/" aria-current="page"/);
    expect(read(TIMELINE)).toMatch(/<a href="\/idovonal\/" aria-current="page"/);
    expect(read('index.html')).not.toMatch(/<div[^>]*id="fomenu"[\s\S]*?aria-current[\s\S]*?<\/div>/);
  });

  it.each(THEME_PAGES)('marks Idővonal as the parent section on %s', (page) => {
    const menu = /<div[^>]*id="fomenu"[^>]*>([\s\S]*?)<\/div>/.exec(read(page))?.[1] ?? '';
    expect(menu).toMatch(/<a href="\/idovonal\/" class="is-parent">/);
    expect(menu).not.toContain('aria-current');
  });
});

describe('statistics', () => {
  const measurementId: string = parseYaml(readFileSync('editorial/site.yaml', 'utf8')).analytics?.measurementId ?? '';
  const isRelease = !read('index.html').includes('class="draft-banner"');
  const enabled = isRelease && measurementId !== '';
  const allPages = [...PAGES, '404.html'];

  it('loads no third-party script from the static HTML', () => {
    for (const page of allPages) {
      expect(read(page)).not.toMatch(/<script[^>]+src="(https?:)?\/\//);
    }
  });

  it('names every zoomable image by its source file, without the build hash', () => {
    const assetNames = ['src/assets', 'assets']
      .flatMap((dir) => readdirSync(dir, { recursive: true, encoding: 'utf8' }))
      .map((path) => path.split('/').pop()!.split('.')[0]);
    for (const page of PAGES) {
      const links = [...read(page).matchAll(/<a class="evidence__link"[^>]*>/g)].map((match) => match[0]);
      for (const link of links) {
        const name = /data-stat-image="([^"]*)"/.exec(link)?.[1] ?? '';
        expect(name).toMatch(/^[a-z0-9-]+$/);
        expect(assetNames).toContain(name);
      }
    }
  });

  if (!enabled) {
    it('has no trace of analytics without a measurement ID or in a draft build', () => {
      for (const page of allPages) {
        const html = read(page);
        for (const marker of ['id="statisztika"', 'data-consent-settings', 'id="adatkezeles"', 'googletagmanager']) {
          expect(html).not.toContain(marker);
        }
      }
    });
    return;
  }

  for (const page of allPages) {
    it(`${page} has the hidden consent notice and the footer settings button`, () => {
      const html = read(page);
      const notice = /<section[^>]*id="statisztika"[^>]*>/.exec(html)?.[0] ?? '';
      expect(count(html, /id="statisztika"/g)).toBe(1);
      expect(notice).toMatch(/\shidden[\s>]/);
      expect(notice).toContain(`data-measurement-id="${measurementId}"`);
      expect(html).toMatch(/data-consent="granted"[^>]*>Elfogadom</);
      expect(html).toMatch(/data-consent="denied"[^>]*>Nem kérem</);
      const footer = /<footer class="site-footer"[\s\S]*?<\/footer>/.exec(html)?.[0] ?? '';
      expect(count(footer, /data-consent-settings/g)).toBe(1);
    });
  }

  it('explains the data processing on the Impresszum', () => {
    const html = read('impresszum/index.html');
    expect(html).toMatch(/<h2 id="adatkezeles">Adatkezelés<\/h2>/);
    expect(html).toContain('Google Ireland');
  });

  it('says that consent also lets the browser remember the timeline setting', () => {
    for (const page of allPages) expect(read(page)).toContain('megjegyezzük a böngészőjében');
    const section = /<section aria-labelledby="adatkezeles">[\s\S]*?<\/section>/.exec(read('impresszum/index.html'))?.[0] ?? '';
    expect(section).toContain('<dt>Idővonal-beállítás</dt>');
    expect(section).toContain('(d18-idovonal)');
  });
});

describe('timeline closing', () => {
  const html = read(TIMELINE);
  const block = /<section class="container timeline-closing"[\s\S]*?<\/section>/.exec(html)?.[0] ?? '';
  const text = (fragment: string) => fragment.replace(/<[^>]+>/g, '').trim();

  it('closes the full timeline once, after the last era and before the end of main', () => {
    expect(count(html, /class="container timeline-closing"/g)).toBe(1);
    const position = html.indexOf(block);
    expect(position).toBeGreaterThan(html.lastIndexOf('id="esemenyek-1946-1968"'));
    expect(position).toBeLessThan(html.indexOf('</main>'));
    expect(count(html, /class="timeline timeline--ends"/g)).toBe(1);
    expect(html.indexOf('<ol class="timeline timeline--ends"')).toBeGreaterThan(html.lastIndexOf('id="esemenyek-1946-1968"'));
  });

  it('has no decoration, button or year', () => {
    expect(block).not.toMatch(/<(hr|img|svg|button|time)[\s>]/);
    expect(text(block)).not.toMatch(/\b\d{4}\b/);
  });

  it('shows the owner text verbatim, with only „ossza meg velünk” linking to the Impresszum', () => {
    expect(block).toMatch(/<h2 id="tortenet-folytatodik">A történet folytatódik<\/h2>/);
    const paragraphs = [...block.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((match) => match[1]);
    expect(paragraphs.map(text)).toEqual([
      'A hatvanas évek után jóval kevesebb nyilvános forrás maradt fenn. Az újabb évtizedek történeteit ezért leginkább azok őrzik, akik a házban éltek vagy ma is itt laknak.',
      'Ha Ön vagy családtagja itt lakott, és van régi fényképe, dokumentuma vagy egy megőrzött története a házról, kérem, ossza meg velünk! Minden apró emlék segít továbbírni a ház krónikáját.',
    ]);
    expect([...block.matchAll(/href="([^"]+)"/g)].map((match) => match[1])).toEqual(['/impresszum/']);
    expect(block).toContain('<a href="/impresszum/">ossza meg velünk</a>!');
  });

  it('appears on no other page', () => {
    for (const page of [...PAGES.filter((page) => page !== TIMELINE), '404.html']) {
      expect(read(page)).not.toContain('class="container timeline-closing"');
    }
  });
});

describe('timeline scope', () => {
  const html = read(TIMELINE);
  const { events } = parseTimeline(readFileSync('input/timeline.md', 'utf8'));
  const panel = /<aside[^>]*id="ido-latomezo"[\s\S]*?<\/aside>/.exec(html)?.[0] ?? '';
  const firstOpener = html.indexOf('class="era-opener');
  const legendIcon = (category: string) =>
    new RegExp(`class="legend__icon legend__icon--${category}">(<svg[\\s\\S]*?</svg>)`).exec(html)?.[1];

  it('keeps every event in the page', () => {
    expect(count(html, /data-event-id="/g)).toBe(events.length);
  });

  it('places one panel between the Jelmagyarázat and the first chapter opener', () => {
    expect(count(html, /id="ido-latomezo"/g)).toBe(1);
    const position = html.indexOf('id="ido-latomezo"');
    expect(position).toBeGreaterThan(html.indexOf('id="jelmagyarazat"'));
    expect(position).toBeLessThan(firstOpener);
    expect(panel).toMatch(/<aside[^>]*popover="auto"/);
  });

  it('has only the question, a labelled four-step range and a live status', () => {
    expect(panel).toMatch(/<p class="scope__question" id="ido-latomezo-kerdes">Milyen messzire nézzünk a háztól\?<\/p>/);
    const range = /<input[^>]*type="range"[^>]*>/.exec(panel)?.[0] ?? '';
    for (const attribute of ['min="0"', 'max="3"', 'step="1"', 'value="1"', 'aria-valuetext="Környék"', 'aria-labelledby="ido-latomezo-kerdes"']) {
      expect(range).toContain(attribute);
    }
    expect(panel).not.toContain('scope__help');
    expect(count(panel, /aria-live="polite"/g)).toBe(1);
  });

  it('labels the four steps in order with the Jelmagyarázat icons', () => {
    const ticks = [...panel.matchAll(/<span class="scope__tick scope__tick--(\w+)" data-scope-step="(\d)">(<svg[\s\S]*?<\/svg>)\s*([^<]+)<\/span>/g)];
    expect(ticks.map((tick) => [tick[1], tick[2], tick[4].replace(/\u00ad|&shy;/g, '').trim()])).toEqual([
      ['house', '0', 'Ház'],
      ['area', '1', 'Környék'],
      ['hungary', '2', 'Magyarország'],
      ['world', '3', 'Világ'],
    ]);
    for (const tick of ticks) expect(tick[3]).toBe(legendIcon(tick[1]));
  });

  it('pre-renders the cumulative count of every era for each scope', () => {
    const eras = [...new Set(events.map((event) => event.era))];
    for (const era of eras) {
      const section = new RegExp(`<section[^>]*id="esemenyek-${era}"[\\s\\S]*?</section>`).exec(html)?.[0] ?? '';
      const rendered = Object.fromEntries(
        [...section.matchAll(/<span data-scope-count="(\w+)">(\d+)<\/span>/g)].map((match) => [match[1], Number(match[2])]),
      );
      expect(rendered).toEqual(scopeCounts(events.filter((event) => event.era === era)));
    }
  });

  it('has a round button that opens the panel and shows the current scope icon', () => {
    const toggle = /<button[^>]*class="scope-toggle"[^>]*>[\s\S]*?<\/button>/.exec(html)?.[0] ?? '';
    expect(toggle).toContain('popovertarget="ido-latomezo"');
    expect(toggle).toContain('aria-label="Milyen messzire nézzünk a háztól?"');
    expect(count(toggle, /class="scope-toggle__icon scope-toggle__icon--/g)).toBe(4);
  });

  it('places the panel beside the timeline from 1100px and as a popover below', () => {
    const css = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)]
      .map((match) => readFileSync(`dist${match[1]}`, 'utf8'))
      .join('')
      .concat([...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((match) => match[1]).join(''));
    expect(css).toMatch(/\((min-width:\s*|width\s*>=\s*)1100px\)/);
    expect(css).toContain('.scope:popover-open');
  });

  it('names the categories as the scales of the story in the Jelmagyarázat', () => {
    const legend = /<section[^>]*aria-label="Jelmagyarázat"[\s\S]*?<\/section>/.exec(html)?.[0] ?? '';
    expect([...legend.matchAll(/<h3>([^<]+)<\/h3>/g)].map((match) => match[1])).toEqual([
      'A történet léptékei',
      'Bizonyosság',
      'Mit hallgatott Budapest?',
      'Milyen messzire nézzünk a háztól?',
    ]);
  });

  it('explains the slider at the end of the Jelmagyarázat', () => {
    const legend = /<section[^>]*aria-label="Jelmagyarázat"[\s\S]*?<\/section>/.exec(html)?.[0] ?? '';
    const groups = legend.split('class="legend__group');
    const last = groups[groups.length - 1];
    expect(last).toContain('<h3>Milyen messzire nézzünk a háztól?</h3>');
    expect(last).toContain('tágítja a történet látómezejét.');
    expect(last).not.toContain('Környék állással');
  });

  it('sets the scope in an inline script before the first chapter opener', () => {
    const position = html.indexOf('dataset.scope');
    expect(position).toBeGreaterThan(0);
    expect(position).toBeLessThan(firstOpener);
  });

  it('appears on no other page', () => {
    for (const page of [...PAGES.filter((page) => page !== TIMELINE), '404.html']) {
      const other = read(page);
      for (const marker of ['id="ido-latomezo"', '<span data-scope-count', 'dataset.scope']) expect(other).not.toContain(marker);
    }
  });
});

describe('music layer', () => {
  const html = read(TIMELINE);
  const music = buildMusicEntries(
    musicEditorialSchema.parse(parseYaml(readFileSync('editorial/music.yaml', 'utf8'))).music_timeline.items,
  );
  const { events } = parseTimeline(readFileSync('input/timeline.md', 'utf8'));
  const cards = [...html.matchAll(/<li class="event event--music"[\s\S]*?<\/li>/g)].map((match) => match[0]);
  const player = /<section class="music-player"[\s\S]*?<\/section>/.exec(html)?.[0] ?? '';
  const unescape = (text: string) =>
    text.replaceAll('&#39;', "'").replaceAll('&quot;', '"').replaceAll('&amp;', '&');
  const panelOf = (card: string) => /<details class="music__sources">[\s\S]*?<\/details>/.exec(card)?.[0] ?? '';
  const outsidePanel = (card: string) => card.replace(panelOf(card), '');
  // Markup with text and attribute values removed, and without the parts only some songs have.
  const skeleton = (card: string) =>
    card
      .replace(/<p class="(music__recording|music__actions)">[\s\S]*?<\/p>(?=\s*(<p|<div|<details|<\/div))/g, '')
      .replace(/<div class="music__media"[\s\S]*?<\/div>/g, '')
      .replace(/<p class="(event__sources|music__recording-note|music__media-credit)">[\s\S]*?<\/p>/g, '')
      .replace(/ music--with-media/g, '')
      .replace(/="[^"]*"/g, '=""')
      .replace(/>[^<]*</g, '><');

  it('renders one card per song, with its own anchor, in its era', () => {
    expect(cards).toHaveLength(music.length);
    for (const entry of music) {
      const section = new RegExp(`<section[^>]*id="esemenyek-${entry.era}"[\\s\\S]*?</section>`).exec(html)?.[0] ?? '';
      expect(section, entry.anchor).toContain(`id="${entry.anchor}" data-music-id="${entry.anchor}" data-category="area"`);
    }
    expect(new Set(music.map((entry) => entry.anchor)).size).toBe(music.length);
  });

  it('places each card after the events of the same or an earlier year', () => {
    const rows = [...html.matchAll(/<li class="event[^"]*"[^>]*?(?:data-event-id|data-music-id)="([^"]+)"/g)].map((m) => m[1]);
    expect(rows.filter((id) => !id.startsWith('zene-'))).toEqual(events.map((event) => event.id));
    for (const entry of music) {
      const index = rows.indexOf(entry.anchor);
      const next = events.find((event) => event.id === rows[index + 1]);
      if (next?.era === entry.era && next.sortStart) expect(Number(next.sortStart.slice(0, 4))).toBeGreaterThan(entry.year);
    }
  });

  it('puts the year in the date column and the text in order, with the shared icon', () => {
    for (const [index, card] of cards.entries()) {
      const entry = music[index];
      expect(card, entry.anchor).toMatch(
        new RegExp(
          `data-category="area"><p class="event__date"><time datetime="${entry.year}">${entry.year}</time></p>` +
            '<span class="event__node">',
        ),
      );
      const order = [
        'class="event__node"',
        'class="music__kicker',
        'class="music__title"',
        'class="music__credit"',
        'class="music__text"',
        'class="music__recording"',
        'class="music__actions"',
        '<details class="music__sources">',
      ];
      const positions = order.map((marker) => card.indexOf(marker));
      expect(positions.every((position, i) => position >= 0 && (i === 0 || position > positions[i - 1])), entry.anchor).toBe(true);
      const kicker = /<p class="music__kicker kicker">([\s\S]*?)<\/p>/.exec(card)?.[1] ?? '';
      expect(kicker.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').trim()).toBe('Mit hallgatott Budapest?');
      expect(card).not.toMatch(/<iframe|<video|ytimg|data-event-id/);
    }
    expect(new Set(cards.map((card) => /class="event__node">(<svg[\s\S]*?<\/svg>)/.exec(card)?.[1])).size).toBe(1);
  });

  it('uses one card design for every song', () => {
    expect(new Set(cards.map(skeleton)).size).toBe(1);
  });

  it('shows a short recording line and keeps the long note in the sources panel', () => {
    for (const [index, card] of cards.entries()) {
      const entry = music[index];
      const line = /<p class="music__recording">([^<]*)(?:<span class="music__recording-detail">([^<]*)<\/span>)?<\/p>/.exec(card);
      expect(line, entry.anchor).not.toBeNull();
      expect(unescape(line![1]).trim()).toBe(entry.recording!.primary);
      expect(line![2] && unescape(line![2])).toBe(entry.recording!.secondary);
      const body = outsidePanel(card);
      for (const relation of Object.keys(RECORDING_RELATIONS)) expect(body).not.toContain(relation);
      expect(unescape(body)).not.toContain(entry.recordingNote);
      expect(body.replace(/<a class="music__external"[\s\S]*?<\/a>/, '')).not.toContain('YouTube');
      if (entry.recordingNote) {
        const note = /<p class="music__recording-note">([^<]*)<\/p>/.exec(panelOf(card))?.[1] ?? '';
        expect(unescape(note)).toBe(entry.recordingNote);
      }
    }
  });

  it('folds the sources into a closed Források panel', () => {
    for (const [index, card] of cards.entries()) {
      const entry = music[index];
      expect(count(card, /<details/g), entry.anchor).toBe(1);
      const panel = panelOf(card);
      expect(panel).not.toMatch(/<details[^>]*\bopen\b/);
      const summary = /<summary class="music__sources-toggle">([^<]*)<\/summary>/.exec(panel)?.[1].trim();
      expect(summary).toBe(entry.sources.length > 0 ? `Források · ${entry.sources.length}` : 'Források');
      for (const source of entry.sources) {
        expect(panel).toContain(`href="${source.url}"`);
        expect(outsidePanel(card)).not.toContain(`href="${source.url}"`);
      }
    }
  });

  it('shows an archive image only for songs with media, lazily and with its credit in the panel', () => {
    const graph = jsonLdGraph(html);
    for (const [index, card] of cards.entries()) {
      const entry = music[index];
      const article = /<article class="([^"]*)"/.exec(card)?.[1] ?? '';
      if (!entry.media) {
        expect(article, entry.anchor).not.toContain('music--with-media');
        expect(card).not.toMatch(/<img|<picture|srcset/);
        continue;
      }
      expect(article, entry.anchor).toContain('music--with-media');
      const box = /<div class="music__media" style="--music-image-position: ([^"]+)">([\s\S]*?)<\/div>/.exec(card);
      expect(box?.[1]).toBe(entry.media.position);
      const picture = box?.[2] ?? '';
      expect(picture).toMatch(/<source[^>]*type="image\/avif"[^>]*srcset=|<source[^>]*srcset=[^>]*type="image\/avif"/);
      expect(picture).toMatch(/<source[^>]*type="image\/webp"[^>]*srcset=|<source[^>]*srcset=[^>]*type="image\/webp"/);
      const img = /<img[^>]*>/.exec(picture)?.[0] ?? '';
      for (const attribute of ['loading="lazy"', 'decoding="async"', `alt="${entry.media.decorative ? '' : entry.media.alt}"`]) {
        expect(img).toContain(attribute);
      }
      expect(img).toMatch(/width="\d+"/);
      expect(img).toMatch(/height="\d+"/);
      expect(card).not.toMatch(/<a[^>]*>\s*<picture/);
      const credit = unescape(/<p class="music__media-credit">([\s\S]*?)<\/p>/.exec(panelOf(card))?.[1] ?? '');
      expect(credit).toContain(entry.media.credit);
      expect(credit).toContain(entry.media.license);
      expect(graph.some((node) => node['@type'] === 'ImageObject' && String(node.url).endsWith(`/#${entry.anchor}`))).toBe(true);
    }
  });

  it('offers Meghallgatom, and a YouTube link only as the no-JS fallback', () => {
    for (const [index, card] of cards.entries()) {
      const entry = music[index];
      if (!entry.youtubeId) {
        expect(card).not.toContain('music__actions');
        continue;
      }
      const button = /<button[^>]*class="music__play"[\s\S]*?<\/button>/.exec(card)?.[0] ?? '';
      expect(button).toContain('type="button"');
      expect(button).toContain(`data-music-youtube-id="${entry.youtubeId}"`);
      expect(unescape(button)).toContain(`data-music-credit="${entry.credit}"`);
      // The player names who is heard; the card's credit line may name the composer instead.
      expect(button).toContain(`data-music-artist="${entry.recordingArtist}"`);
      // The accessible name starts with the visible label and adds the title, so speech input matches the screen.
      const name = button
        .replace(/<span[^>]*aria-hidden="true"[^>]*>[^<]*<\/span>/g, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      expect(name).toBe(`Meghallgatom – ${entry.title}`);
      expect(button).toContain('<span class="music__play-symbol" aria-hidden="true">▷</span>');
      expect(button).not.toContain('YouTube');
      expect(card).toContain(`<a class="music__external" href="${entry.youtubeUrl}"`);
    }
  });

  it('keeps music out of the event counts and the structured data', () => {
    expect(count(html, /data-event-id="/g)).toBe(events.length);
    const graph = JSON.stringify(jsonLdGraph(html).filter((node) => node['@type'] !== 'ImageObject'));
    for (const entry of music) expect(graph).not.toContain(entry.title);
  });

  it('has one hidden player shell and loads nothing from YouTube', () => {
    expect(count(html, /<section class="music-player"/g)).toBe(1);
    expect(player).toMatch(/<section class="music-player" data-music-player hidden aria-label="Zenelejátszó">/);
    for (const marker of ['data-music-toggle', 'data-music-jump', 'data-music-external', 'aria-label="Zenelejátszó bezárása"', 'aria-live="polite"']) {
      expect(player).toContain(marker);
    }
    expect(player).toContain('Ez a felvétel jelenleg nem játszható le itt.');
    expect(player).toContain('<span class="music-player__jump-short">Idővonal</span>');
    expect(player).toMatch(/data-music-player-title[\s\S]*data-music-player-credit[\s\S]*data-music-player-artist/);
    expect(player).toMatch(/<a[^>]*data-music-external[^>]*target="_blank"[^>]*rel="noopener noreferrer"/);
    expect(html).not.toContain('<iframe');
    expect(html).not.toMatch(/<script[^>]*src="[^"]*(youtube|ytimg)/);
  });

  it('explains the music entries in the Jelmagyarázat', () => {
    const group = /<div class="legend__group legend__group--music">[\s\S]*?<\/div>/.exec(html)?.[0] ?? '';
    expect(group).toContain('<h3>Mit hallgatott Budapest?</h3>');
    expect(group).toContain('Nem azt jelenti, hogy a 18-as ház');
  });

  it('discloses the embed in the Impresszum', () => {
    const section = /<section aria-labelledby="zenei-felvetelek">[\s\S]*?<\/section>/.exec(read('impresszum/index.html'))?.[0] ?? '';
    expect(section).toContain('youtube-nocookie.com');
    expect(section).toContain('„Meghallgatom” gomb megnyomása után');
  });
});


describe('source-criticism disclosure', () => {
  const html = read(TIMELINE);
  const editorial: Record<string, { sourceCriticism?: string[] }> = parseYaml(readFileSync('editorial/events.yaml', 'utf8'));
  const cards = new Map(
    [...html.matchAll(/<li class="event[^"]*"[^>]*data-event-id="([^"]+)"[\s\S]*?<\/li>/g)].map((match) => [match[1], match[0]]),
  );
  const withNotes = Object.entries(editorial).filter(([, entry]) => entry.sourceCriticism);

  it('appears once on each event with notes and nowhere else', () => {
    expect(withNotes.length).toBeGreaterThan(0);
    expect(count(html, /<details class="event__criticism"/g)).toBe(withNotes.length);
    for (const [id, card] of cards) {
      expect(count(card, /<details class="event__criticism"/g), id).toBe(editorial[id]?.sourceCriticism ? 1 : 0);
    }
  });

  it('starts closed, opens independently and keeps the fixed label', () => {
    for (const [id, entry] of withNotes) {
      const details = /<details class="event__criticism"[^>]*>([\s\S]*?)<\/details>/.exec(cards.get(id) ?? '');
      expect(details, id).not.toBeNull();
      const [element, inner] = details!;
      // "open" would start it expanded; "name" would make the disclosures close each other.
      expect(element.slice(0, element.indexOf('>')), id).not.toMatch(/\s(open|name)\b/);
      const summary = /<summary[^>]*>([\s\S]*?)<\/summary>/.exec(inner)?.[1] ?? '';
      expect(summary.replace(/<span class="visually-hidden">[\s\S]*?<\/span>/, '').trim(), id).toBe(
        'Forráskritika és pontosítások',
      );
      expect(count(inner, /<p>/g), id).toBe(entry.sourceCriticism!.length);
    }
  });

  it('keeps the source links outside and after the disclosure', () => {
    for (const [id] of withNotes) {
      const card = cards.get(id) ?? '';
      const sourcesAt = card.indexOf('<p class="event__sources">');
      if (sourcesAt === -1) continue;
      expect(sourcesAt, id).toBeGreaterThan(card.indexOf('</details>'));
    }
  });
});
