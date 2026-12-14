import { describe, expect, it } from 'vitest';
import { resolveConsent } from '../../src/lib/statistics/consent.ts';
import { MUSIC_EVENT_NAMES, musicStatisticsEvent, statisticsEventFor } from '../../src/lib/statistics/events.ts';

describe('resolveConsent', () => {
  it('treats unavailable storage as a refusal', () => {
    expect(resolveConsent(new Error('blocked'), {})).toBe('denied');
  });

  it('treats Global Privacy Control as a refusal', () => {
    expect(resolveConsent(null, { gpc: true })).toBe('denied');
  });

  it('treats Do Not Track as a refusal', () => {
    expect(resolveConsent(null, { dnt: '1' })).toBe('denied');
  });

  it('lets a browser signal override an earlier acceptance', () => {
    expect(resolveConsent('granted', { gpc: true })).toBe('denied');
  });

  it('returns a stored choice', () => {
    expect(resolveConsent('granted', { gpc: false, dnt: '0' })).toBe('granted');
    expect(resolveConsent('denied', {})).toBe('denied');
  });

  it('asks when nothing valid is stored', () => {
    expect(resolveConsent(null, {})).toBe('ask');
    expect(resolveConsent('yes', { dnt: null })).toBe('ask');
  });
});

describe('statisticsEventFor', () => {
  const base = {
    dataset: {},
    inEraNav: false,
    inContent: false,
    inMusicPlayer: false,
    pagePath: '/',
    siteOrigin: 'https://www.dembinszky18.hu',
  };

  it('reports an archive source with the timeline event it belongs to', () => {
    const link = { ...base, href: 'https://fortepan.hu/hu/photos/?id=1', inContent: true, eventId: 'e-1908' };
    expect(statisticsEventFor(link)).toEqual({
      name: 'archive_source_click',
      params: { source_url: 'https://fortepan.hu/hu/photos/?id=1', timeline_event: 'e-1908' },
    });
  });

  it('uses the page path for a source on a story page', () => {
    const link = { ...base, href: 'https://library.hungaricana.hu/x', inContent: true, pagePath: '/nevado/' };
    expect(statisticsEventFor(link)?.params.timeline_event).toBe('/nevado/');
  });

  it('reports a zoomed image by its name', () => {
    const link = {
      ...base,
      href: 'https://www.dembinszky18.hu/_astro/a.jpg',
      dataset: { statImage: 'fortepan-1' },
      inContent: true,
    };
    expect(statisticsEventFor(link)).toEqual({ name: 'image_zoom', params: { image_name: 'fortepan-1' } });
  });

  it('reports an era chosen in the era bar', () => {
    const link = { ...base, href: 'https://www.dembinszky18.hu/idovonal/#korszak-1914-1938', inEraNav: true };
    expect(statisticsEventFor(link)).toEqual({ name: 'era_select', params: { era: '1914-1938' } });
  });

  it('ignores other links in the era bar, internal and mail links, and links outside the content', () => {
    expect(statisticsEventFor({ ...base, href: 'https://www.dembinszky18.hu/nevado/', inEraNav: true })).toBeNull();
    expect(statisticsEventFor({ ...base, href: 'https://www.dembinszky18.hu/idovonal/#korszak-1914-1938' })).toBeNull();
    expect(statisticsEventFor({ ...base, href: 'https://example.org/' })).toBeNull();
    expect(statisticsEventFor({ ...base, href: 'https://www.dembinszky18.hu/nevado/', inContent: true })).toBeNull();
    expect(statisticsEventFor({ ...base, href: 'mailto:someone@example.org', inContent: true })).toBeNull();
  });
});

describe('music statistics', () => {
  const params = { year: '1935', title: 'Szomorú vasárnap', artist: 'Kalmár Pál', youtube_id: 'dQw4w9WgXcQ' };

  it('leaves the player link to music_open_youtube', () => {
    const link = {
      href: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      dataset: {},
      inEraNav: false,
      inContent: true,
      inMusicPlayer: true,
      pagePath: '/',
      siteOrigin: 'https://www.dembinszky18.hu',
    };
    expect(statisticsEventFor(link)).toBeNull();
    expect(statisticsEventFor({ ...link, inMusicPlayer: false, eventId: 'zene-1935-szomoru-vasarnap' })).toEqual({
      name: 'archive_source_click',
      params: { source_url: link.href, timeline_event: 'zene-1935-szomoru-vasarnap' },
    });
  });

  it.each(MUSIC_EVENT_NAMES)('passes %s through', (name) => {
    expect(musicStatisticsEvent({ name, params: { ...params, extra: 'x' } })).toEqual({ name, params });
  });

  it('rejects unknown names and incomplete params', () => {
    expect(musicStatisticsEvent({ name: 'music_skip', params })).toBeNull();
    expect(musicStatisticsEvent({ name: 'music_play', params: { ...params, year: 1935 } })).toBeNull();
    expect(musicStatisticsEvent({ name: 'music_play' })).toBeNull();
    expect(musicStatisticsEvent(null)).toBeNull();
  });
});
