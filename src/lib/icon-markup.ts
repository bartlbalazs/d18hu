/**
 * Prepares an SVG source for inlining as decoration: sized by CSS (no width/height), hidden from assistive
 * tech and tagged with its id. Kept free of imports so browser scripts can use it without the icon set.
 */
export function decorativeIcon(svg: string, id: string): string {
  const compact = svg.replace(/<\?xml[^>]*>/, '').replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();
  return compact.replace(/^<svg([^>]*)>/, (_tag, attributes: string) => {
    const kept = attributes.replace(/\s(?:class|width|height)="[^"]*"/g, '');
    return `<svg class="icon" data-icon="${id}"${kept} aria-hidden="true" focusable="false">`;
  });
}

/**
 * The same SVG as a `<symbol id="icon-<id>">` for an in-page sprite. The root's presentation attributes move to
 * a group, except stroke-width, so the CSS stroke on .icon still reaches the Lucide drawings through `<use>`.
 */
export function iconSymbol(svg: string, id: string): string {
  const compact = svg.replace(/<\?xml[^>]*>/, '').replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();
  const match = /^<svg([^>]*)>([\s\S]*)<\/svg>$/.exec(compact);
  if (!match) throw new Error(`Not an SVG: ${id}`);
  const [, attributes, inner] = match;
  const viewBox = /\sviewBox="([^"]*)"/.exec(attributes)?.[1] ?? '0 0 24 24';
  const presentation = [...attributes.matchAll(/\s(fill|stroke|stroke-linecap|stroke-linejoin)="[^"]*"/g)]
    .map((attribute) => attribute[0])
    .join('');
  return `<symbol id="icon-${id}" viewBox="${viewBox}"><g${presentation}>${inner}</g></symbol>`;
}
