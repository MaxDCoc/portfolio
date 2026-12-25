import { describe, expect, it } from 'vitest'
import { landing, parsePath, pathFor, withLang } from '../src/lib/paths'
import { PROJECT_SLUGS } from '../src/content/slugs'
import { fill, localTime, relativeTime } from '../src/lib/format'

describe('parsePath', () => {
  it('reads the home page in both languages', () => {
    expect(parsePath('/')).toEqual({ name: 'home', lang: 'en' })
    expect(parsePath('/es')).toEqual({ name: 'home', lang: 'es' })
    expect(parsePath('/es/')).toEqual({ name: 'home', lang: 'es' })
  })

  it('reads every project in both languages', () => {
    for (const slug of PROJECT_SLUGS) {
      expect(parsePath(`/work/${slug}`)).toEqual({ name: 'case', lang: 'en', slug })
      expect(parsePath(`/es/work/${slug}/`)).toEqual({ name: 'case', lang: 'es', slug })
    }
  })

  it('treats unknown paths as not found but keeps the language', () => {
    expect(parsePath('/work/nope')).toEqual({ name: 'notfound', lang: 'en' })
    expect(parsePath('/es/whatever')).toEqual({ name: 'notfound', lang: 'es' })
    expect(parsePath('/espanol')).toEqual({ name: 'notfound', lang: 'en' })
  })
})

describe('the language of a visit to the root', () => {
  it('goes by the browser the first time', () => {
    expect(landing('/', null, 'es-AR')).toBe('/es/')
    expect(landing('/', null, 'en-US')).toBeNull()
  })

  it('goes by what the person chose before, whatever the browser says', () => {
    expect(landing('/', 'es', 'es-AR')).toBe('/es/')
    expect(landing('/', 'es', 'en-US')).toBe('/es/')
    expect(landing('/', 'en', 'es-AR')).toBeNull()
  })

  it('leaves every other address in the language it says', () => {
    expect(landing('/work/faro', 'es', 'es-AR')).toBeNull()
    expect(landing('/es/', 'en', 'en-US')).toBeNull()
  })
})

describe('withLang and pathFor', () => {
  it('prefixes only Spanish', () => {
    expect(withLang('/', 'en')).toBe('/')
    expect(withLang('/', 'es')).toBe('/es/')
    expect(withLang('/work/lockit', 'es')).toBe('/es/work/lockit')
    expect(withLang('work/lockit', 'en')).toBe('/work/lockit')
  })

  it('round-trips a route through the other language', () => {
    for (const slug of PROJECT_SLUGS) {
      const es = pathFor({ name: 'case', lang: 'en', slug }, 'es')
      expect(parsePath(es)).toEqual({ name: 'case', lang: 'es', slug })
      const en = pathFor(parsePath(es), 'en')
      expect(parsePath(en)).toEqual({ name: 'case', lang: 'en', slug })
    }
    expect(pathFor({ name: 'notfound', lang: 'es' }, 'en')).toBe('/')
  })
})

describe('format helpers', () => {
  it('fills placeholders', () => {
    expect(fill('{n} shown of {total}', { n: 3, total: 8 })).toBe('3 shown of 8')
    expect(fill('no vars', {})).toBe('no vars')
  })

  it('describes time relative to a fixed now, in both languages', () => {
    const now = Date.parse('2026-11-07T12:00:00Z')
    expect(relativeTime('2026-11-04T12:00:00Z', 'en', now)).toBe('3 days ago')
    expect(relativeTime('2026-11-04T12:00:00Z', 'es', now)).toBe('hace 3 días')
    expect(relativeTime('2026-11-07T11:00:00Z', 'en', now)).toBe('1 hour ago')
  })

  it('shows the clock in the requested time zone', () => {
    const noonUtc = new Date('2026-11-07T15:00:00Z')
    expect(localTime('en', 'America/Argentina/Buenos_Aires', noonUtc)).toBe('12:00')
  })
})
