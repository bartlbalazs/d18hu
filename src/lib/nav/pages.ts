/** The site's global pages, in menu order: the header, the footer and the theme data all read this list. */
export const GLOBAL_PAGES = [
  { key: 'idovonal', href: '/idovonal/', label: 'Idővonal' },
  { key: 'epulet', href: '/epulet/', label: 'Épület' },
  { key: 'epitok', href: '/epitok/', label: 'Építők' },
  { key: 'lakok', href: '/lakok/', label: 'Lakók' },
  { key: 'nevado', href: '/nevado/', label: 'Névadó' },
  { key: 'impresszum', href: '/impresszum/', label: 'Impresszum' },
] as const;

export type GlobalPage = (typeof GLOBAL_PAGES)[number];

/** The four background articles, which themes and featured links may point at. */
export const ARTICLE_PAGES = ['epulet', 'epitok', 'lakok', 'nevado'] as const;
export type ArticlePage = (typeof ARTICLE_PAGES)[number];

export function globalPage(key: GlobalPage['key']): GlobalPage {
  return GLOBAL_PAGES.find((page) => page.key === key)!;
}
