import type { Lang } from './types'

/**
 * Public facts about the site owner. The phone number from the CV is left out on
 * purpose: it would be scraped from a public page. Email, GitHub and LinkedIn are enough.
 */
export const SITE = {
  name: 'Maximiliano Cocito',
  email: 'maxcocito@gmail.com',
  githubUser: 'MaxDCoc',
  github: 'https://github.com/MaxDCoc',
  linkedin: 'https://www.linkedin.com/in/maximiliano-cocito',
  city: 'Resistencia, Chaco, Argentina',
  timeZone: 'America/Argentina/Buenos_Aires',
  gmt: 'GMT-3',
  cv: {
    en: '/cv/Maximiliano_Cocito_CV_EN.pdf',
    es: '/cv/Maximiliano_Cocito_CV_ES.pdf',
  } satisfies Record<Lang, string>,
} as const

export const LANGS: readonly Lang[] = ['en', 'es']
export const DEFAULT_LANG: Lang = 'en'
