import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { UI, type Dict } from '../content/ui'
import { PROJECTS } from '../content/projects'
import type { L, Lang } from '../content/types'
import { pathFor, useRouter } from './router'

interface I18nValue {
  lang: Lang
  t: Dict
  /** Picks the current language from a localized value. */
  pick: <T>(value: L<T>) => T
  setLang: (lang: Lang) => void
}

const I18nContext = createContext<I18nValue | null>(null)

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>')
  return ctx
}

function setMeta(selector: string, attr: string, value: string): void {
  document.head.querySelector(selector)?.setAttribute(attr, value)
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const { route, navigate } = useRouter()
  const lang = route.lang
  const t = UI[lang]

  const setLang = useCallback(
    (next: Lang) => {
      if (next === lang) return
      try {
        localStorage.setItem('lang', next)
      } catch {
        /* storage can be blocked; the URL still carries the language */
      }
      navigate(pathFor(route, next))
    },
    [lang, navigate, route],
  )

  // First visit from a Spanish browser lands on /es/ unless the person chose before.
  useEffect(() => {
    if (window.location.pathname !== '/') return
    let stored: string | null = null
    try {
      stored = localStorage.getItem('lang')
    } catch {
      /* ignore */
    }
    if (!stored && navigator.language.toLowerCase().startsWith('es')) navigate('/es/', { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep <html lang>, the title and the social tags in step with the page.
  useEffect(() => {
    document.documentElement.lang = lang
    let title = t.meta.title
    let description = t.meta.description
    if (route.name === 'case') {
      const p = PROJECTS[route.slug]
      title = `${p.title} | Maximiliano Cocito`
      description = p.tagline[lang]
    } else if (route.name === 'notfound') {
      title = `${t.notFound.title} | Maximiliano Cocito`
    }
    document.title = title
    setMeta('meta[name="description"]', 'content', description)
    setMeta('meta[property="og:title"]', 'content', title)
    setMeta('meta[property="og:description"]', 'content', description)
    setMeta('meta[name="twitter:title"]', 'content', title)
    setMeta('meta[name="twitter:description"]', 'content', description)
    setMeta('meta[property="og:locale"]', 'content', lang === 'es' ? 'es_AR' : 'en_US')
  }, [lang, route, t])

  const value = useMemo<I18nValue>(
    () => ({ lang, t, pick: <T,>(v: L<T>) => v[lang], setLang }),
    [lang, t, setLang],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
