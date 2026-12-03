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
  cheprecio: { bg: '#dfe3ea', fg: '#10131a', tone: 'light' },
  faro: { bg: '#0b1622', fg: '#e6eef7', tone: 'dark' },
}

const DEFAULT_PLATE: Plate = { bg: '#14161b', fg: '#edeef1', tone: 'dark' }

export const plateOf = (slug: string | null | undefined): Plate => (slug ? PLATES[slug] : undefined) ?? DEFAULT_PLATE
