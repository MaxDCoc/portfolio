import type { Lang } from '../content/types'
import type { ProjectSlug } from '../content/slugs'
import { isSlug } from '../content/projects'

/** Pure URL logic, kept free of React and GSAP so it can be unit tested in Node. */
export type Route =
  | { name: 'home'; lang: Lang }
  | { name: 'case'; lang: Lang; slug: ProjectSlug }
  | { name: 'notfound'; lang: Lang }

/** "/es/work/lockit" -> { name: 'case', lang: 'es', slug: 'lockit' } */
export function parsePath(pathname: string): Route {
  let p = pathname.replace(/\/+$/, '') || '/'
  let lang: Lang = 'en'
  if (p === '/es' || p.startsWith('/es/')) {
    lang = 'es'
    p = p.slice(3) || '/'
  }
  if (p === '/') return { name: 'home', lang }
  const m = /^\/work\/([a-z0-9-]+)$/.exec(p)
  if (m && isSlug(m[1])) return { name: 'case', lang, slug: m[1] }
  return { name: 'notfound', lang }
}

/** Adds the language prefix: withLang('/work/x', 'es') -> '/es/work/x' */
export function withLang(path: string, lang: Lang): string {
  const clean = path.startsWith('/') ? path : `/${path}`
  if (lang === 'en') return clean
  return clean === '/' ? '/es/' : `/es${clean}`
}

/** The same page in another language. */
export function pathFor(route: Route, lang: Lang): string {
  return route.name === 'case' ? withLang(`/work/${route.slug}`, lang) : withLang('/', lang)
}
