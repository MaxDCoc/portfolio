import type { Lang } from '../content/types'

/** Replaces {name} placeholders: fill('{n} shown', { n: 3 }). */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''))
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['week', 604_800],
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
]

/** "3 days ago" / "hace 3 días", from an ISO date. */
export function relativeTime(iso: string, lang: Lang, now = Date.now()): string {
  const diffSeconds = (new Date(iso).getTime() - now) / 1000
  const rtf = new Intl.RelativeTimeFormat(lang === 'es' ? 'es-AR' : 'en', { numeric: 'auto' })
  for (const [unit, seconds] of UNITS) {
    if (Math.abs(diffSeconds) >= seconds) return rtf.format(Math.round(diffSeconds / seconds), unit)
  }
  return rtf.format(0, 'second')
}

/** 24h clock in a given IANA time zone, for the "local time" line. */
export function localTime(lang: Lang, timeZone: string, now = new Date()): string {
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-AR' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone,
  }).format(now)
}
