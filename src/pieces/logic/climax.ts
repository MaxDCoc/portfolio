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
