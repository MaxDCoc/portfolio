/**
 * Plate colours belong to each project, not to the page theme: they are the project's own cover.
 * One source for the stacked cards, the hover preview and the case page.
 */
export interface Plate {
  bg: string
  fg: string
  tone: 'dark' | 'light'
}

const PLATES: Record<string, Plate> = {
  lockit: { bg: '#2a2050', fg: '#f3f0ff', tone: 'dark' },
  crowdwisdom: { bg: '#0f1713', fg: '#e9f3ed', tone: 'dark' },
  climax: { bg: '#071a33', fg: '#e8f3ff', tone: 'dark' },
  cheprecio: { bg: '#8dbde6', fg: '#14215c', tone: 'light' },
  michicho: { bg: '#cbe4f7', fg: '#1c2747', tone: 'light' },
  eden: { bg: '#2d304e', fg: '#eef0fb', tone: 'dark' },
  eike: { bg: '#3d2a8c', fg: '#f2effc', tone: 'dark' },
  'cuentas-claras': { bg: '#0e6e50', fg: '#f1f8f4', tone: 'dark' },
  faro: { bg: '#0b1622', fg: '#e6eef7', tone: 'dark' },
  susi: { bg: '#0f2419', fg: '#e8f5ec', tone: 'dark' },
  dataleak: { bg: '#14161f', fg: '#eceef8', tone: 'dark' },
  carpincho: { bg: '#231a12', fg: '#f4e9dc', tone: 'dark' },
  auctions: { bg: '#1f1512', fg: '#f6e9e3', tone: 'dark' },
  deployflow: { bg: '#10151f', fg: '#e8edf6', tone: 'dark' },
  'la-fabiana': { bg: '#e7ece9', fg: '#111613', tone: 'light' },
  voltcare: { bg: '#0d1a1d', fg: '#e3f3f5', tone: 'dark' },
}

const DEFAULT_PLATE: Plate = { bg: '#14161b', fg: '#edeef1', tone: 'dark' }

export const plateOf = (slug: string | null | undefined): Plate => (slug ? PLATES[slug] : undefined) ?? DEFAULT_PLATE
