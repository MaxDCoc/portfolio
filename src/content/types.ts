import type { ProjectSlug } from './slugs'

export type Lang = 'en' | 'es'

/** A localized value. Every visible string on the site exists in both languages. */
export type L<T = string> = Record<Lang, T>

/** Shorthand used by the content files: l('English', 'Español'). */
export const l = (en: string, es: string): L => ({ en, es })

/** A proper name, the same in both languages. */
export const name = (text: string): L => ({ en: text, es: text })

export type Kind = 'web' | 'mobile' | 'data' | 'infra' | 'embedded' | 'research'

export interface Metric {
  value: L
  label: L
}

export interface ProjectLink {
  kind: 'live' | 'code' | 'paper'
  href: string
  label: L
}

export interface Project {
  slug: ProjectSlug
  /** A proper name with `name`, or a description in both languages with `l`. */
  title: L
  featured: boolean
  period: L
  kinds: Kind[]
  tagline: L
  context: L
  role: L
  /** null when the CV and READMEs do not state it, so the page never guesses. */
  status: L | null
  team: L | null
  stack: string[]
  metrics: Metric[]
  highlights: L<string[]>
  decision: { title: L; body: L } | null
  links: ProjectLink[]
  /**
   * True when the source is the repository's own README and not the CV. The case page then says
   * "what it does" instead of "what I built", so it never claims more than the README does.
   */
  neutral?: boolean
}
