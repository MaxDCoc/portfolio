/** Single source of truth for project URLs. Imported by vite.config.ts (sitemap) and the app. */
export const PROJECT_SLUGS = [
  'lockit',
  'crowdwisdom',
  'climax',
  'cheprecio',
  'michicho',
  'eden',
  'eike',
  'cuentas-claras',
  'susi',
  'dataleak',
  'auctions',
  'deployflow',
  'c45',
  'la-fabiana',
  'voltcare',
  'flota-ops',
  'bottling',
  'pareto-funnel',
  'faro',
  'carpincho',
  'gis-viewer',
  'bienal',
  'taller',
] as const

export type ProjectSlug = (typeof PROJECT_SLUGS)[number]
