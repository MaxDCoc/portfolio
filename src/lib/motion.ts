import { useSyncExternalStore } from 'react'

const RM_QUERY = '(prefers-reduced-motion: reduce)'

export const prefersReducedMotion = (): boolean =>
  typeof matchMedia !== 'undefined' && matchMedia(RM_QUERY).matches

/** Re-renders when the user flips the OS "reduce motion" setting. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(RM_QUERY)
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => matchMedia(RM_QUERY).matches,
    () => false,
  )
}

/** True when the visitor asked the browser to save data. */
export const savesData = (): boolean =>
  typeof navigator !== 'undefined' &&
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true

/**
 * False on devices where a live WebGL scene would hurt more than help: data saver on, or very
 * little memory. They get the still render of the locker instead, and the page works the same.
 */
export function canRunScene(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number }
  if (savesData()) return false
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return false
  return true
}

/** Runs `cb` when the browser is idle (or soon after, where requestIdleCallback is missing). Returns a cancel function. */
export function whenIdle(cb: () => void, timeout = 900): () => void {
  const w = window as unknown as {
    requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number
    cancelIdleCallback?: (id: number) => void
  }
  if (typeof w.requestIdleCallback === 'function') {
    const id = w.requestIdleCallback(cb, { timeout })
    return () => w.cancelIdleCallback?.(id)
  }
  const id = window.setTimeout(cb, 250)
  return () => window.clearTimeout(id)
}

export const isCoarsePointer = (): boolean =>
  typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches

/** Shared easing names (GSAP). Same feel everywhere on the page. */
export const EASE = {
  out: 'expo.out',
  soft: 'power3.out',
  inOut: 'power3.inOut',
} as const

export const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v))
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

/** Frame-rate independent smoothing: call every frame with the elapsed seconds. */
export const damp = (current: number, target: number, lambda: number, dt: number): number =>
  lerp(current, target, 1 - Math.exp(-lambda * dt))

export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}
