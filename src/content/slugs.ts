/** Single source of truth for project URLs. Imported by vite.config.ts (sitemap) and the app. */
export const PROJECT_SLUGS = [
  'lockit',
  'crowdwisdom',
  'climax',
  'cheprecio',
  'la-fabiana',
  'voltcare',
  'auctions',
  'susi',
  'bienal',
  'gis-viewer',
  'c45',
  'taller',
] as const

export type ProjectSlug = (typeof PROJECT_SLUGS)[number]
