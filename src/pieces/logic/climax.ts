/**
 * Climax's next-visit rule, from backend/app/services/proxServ_logic.py: an installation is
 * checked again in 12 months, a service in 18 and a repair in 3. Month arithmetic clamps to the
 * end of a shorter month, as dateutil's relativedelta does.
 */
export type ServiceType = 'installation' | 'service' | 'repair'

export const INTERVAL_MONTHS = { installation: 12, service: 18, repair: 3 } as const

/** Works on the UTC calendar day, so the result does not depend on the visitor's time zone. */
export function nextService(date: Date, type: ServiceType): Date {
  const y = date.getUTCFullYear()
  const m = date.getUTCMonth() + INTERVAL_MONTHS[type]
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
  return new Date(Date.UTC(y, m, Math.min(date.getUTCDate(), lastDay)))
}

const DAY_MS = 86_400_000

/** Whole days from today to the next visit, negative once it is late (diasRestantes in the app). */
export function daysUntil(next: Date, today: Date): number {
  return Math.round((next.getTime() - today.getTime()) / DAY_MS)
}

/**
 * The "Servicios a contactar" list, from backend/app/api/servicios.py: every visit due within the
 * window (30 days by default), late ones included, shown soonest first.
 */
export function toContact<T extends { next: Date }>(items: T[], today: Date, windowDays = 30): T[] {
  return items
    .filter((i) => daysUntil(i.next, today) <= windowDays)
    .sort((a, b) => a.next.getTime() - b.next.getTime())
}

/** The chip on each row of the app's list: late, due within a week, or later. */
export function urgency(days: number): 'overdue' | 'soon' | 'later' {
  if (days < 0) return 'overdue'
  return days <= 7 ? 'soon' : 'later'
}
