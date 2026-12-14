import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse as parseYaml } from 'yaml';
import { icon, iconRef, iconSprite, PACK_ICON_IDS, SPRITE_ICON_IDS, type IconId } from '../../src/lib/icons.ts';

const themes = (parseYaml(readFileSync('editorial/themes.yaml', 'utf8')) as { themes: { slug: string }[] }).themes;
const packFiles = readdirSync('src/icons').filter((file) => file.endsWith('.svg'));
const lucideIds: IconId[] = ['house', 'area', 'hungary', 'world', 'probable', 'hypothesis', 'pause'];

describe('icons', () => {
  it('has a pack icon for every theme and for the full timeline', () => {
    const ids: readonly string[] = PACK_ICON_IDS;
    for (const slug of [...themes.map((theme) => theme.slug), 'idovonal']) expect(ids).toContain(slug);
    expect(themes).toHaveLength(7);
  });

  it('lists exactly the files in src/icons, without the guide-only cursor', () => {
    expect(packFiles.map((file) => file.replace(/\.svg$/, '')).sort()).toEqual([...PACK_ICON_IDS].sort());
    expect(packFiles).not.toContain('cursor.svg');
  });

  it('inlines every icon as CSS-sized decoration in the text colour', () => {
    for (const id of [...PACK_ICON_IDS, ...lucideIds]) {
      const markup = icon(id);
      const openingTag = /^<svg[^>]*>/.exec(markup)?.[0] ?? '';
      expect(openingTag).toContain(`class="icon" data-icon="${id}"`);
      expect(openingTag).toContain('aria-hidden="true"');
      expect(openingTag).toContain('focusable="false"');
      expect(openingTag).toMatch(/viewBox="0 0 (24 24|40 40)"/);
      expect(openingTag).not.toMatch(/\s(width|height)=/);
      expect(markup).toContain('currentColor');
    }
  });

  it('puts every card icon in the sprite once, with the drawing the inline icon has', () => {
    const sprite = iconSprite();
    for (const id of SPRITE_ICON_IDS) {
      expect(sprite.match(new RegExp(`<symbol id="icon-${id}"`, 'g')), id).toHaveLength(1);
      const inner = /<svg[^>]*>([\s\S]*)<\/svg>$/.exec(icon(id))?.[1];
      expect(sprite).toContain(inner);
      expect(iconRef(id)).toBe(`<svg class="icon" data-icon="${id}" aria-hidden="true" focusable="false"><use href="#icon-${id}"/></svg>`);
    }
    expect(sprite).not.toMatch(/<g[^>]*stroke-width=/);
  });
});
