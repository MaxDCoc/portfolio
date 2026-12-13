/**
 * Faro's incident rule, reduced for the page: the same thresholds and hysteresis as
 * `applyObservation` in faro/packages/core/src/incident.ts, without dates or idempotency.
 * One bad check does not open an incident and one good check does not close it.
 */
export type Health = 'unknown' | 'up' | 'down'

export interface HealthState {
  status: Health
  /** Consecutive failures ending at the last check (0 after a success). */
  failStreak: number
  /** Consecutive successes ending at the last check (0 after a failure). */
  successStreak: number
}

export const POLICY = { failureThreshold: 3, recoveryThreshold: 2 } as const

export type IncidentEvent = 'opened' | 'resolved'

export const initialHealth = (): HealthState => ({ status: 'unknown', failStreak: 0, successStreak: 0 })

export function observe(prev: HealthState, ok: boolean): { state: HealthState; event: IncidentEvent | null } {
  const failStreak = ok ? 0 : prev.failStreak + 1
  const successStreak = ok ? prev.successStreak + 1 : 0
  let status = prev.status
  let event: IncidentEvent | null = null

  if (ok) {
    if (prev.status === 'unknown') status = 'up'
    else if (prev.status === 'down' && successStreak >= POLICY.recoveryThreshold) {
      status = 'up'
      event = 'resolved'
    }
  } else if (prev.status !== 'down' && failStreak >= POLICY.failureThreshold) {
    status = 'down'
    event = 'opened'
  }

  return { state: { status, failStreak, successStreak }, event }
}
