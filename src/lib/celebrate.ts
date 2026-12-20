/**
 * The Boca sticker's celebration: rockets that climb and burst into sparks, and confetti that
 * falls from the top, all in the club's colours: blue leads and gold is the accent. Pure particle maths, so it can be tested;
 * the sticker wall owns the canvas and the animation frame.
 */

export const BOCA_BLUES = ['#103f79', '#2f6fc4', '#4f92ee'] as const
const BOCA_GOLDS = ['#f3b229', '#ffd35c'] as const
export const BOCA_COLORS = [...BOCA_BLUES, ...BOCA_GOLDS] as const
type Color = (typeof BOCA_COLORS)[number]

export interface Particle {
  kind: 'rocket' | 'spark' | 'confetti'
  x: number
  y: number
  vx: number
  vy: number
  /** Seconds left; the particle is gone at 0. */
  life: number
  color: Color
  size: number
  angle: number
  spin: number
}

type Rand = () => number
/** Gold shines far more than blue on either theme, so one piece in five is already plenty. */
const GOLD_SHARE = 0.2
const pick = (r: Rand): Color => {
  const set: readonly Color[] = r() < GOLD_SHARE ? BOCA_GOLDS : BOCA_BLUES
  return set[Math.floor(r() * set.length) % set.length]
}
const between = (r: Rand, lo: number, hi: number) => lo + r() * (hi - lo)

const GRAVITY = { rocket: 380, spark: 260, confetti: 300 }
/** Confetti flutters: it never falls faster than this. */
const CONFETTI_MAX_FALL = 240

/** Rockets leave from the bottom edge, spread across the middle of the screen. */
export function launch(view: { w: number; h: number }, n: number, r: Rand = Math.random): Particle[] {
  return Array.from({ length: n }, (_, i) => ({
    kind: 'rocket' as const,
    x: view.w * (0.15 + (0.7 * (i + 0.5)) / n) + between(r, -30, 30),
    y: view.h + between(r, 0, 40),
    vx: between(r, -40, 40),
    // Enough speed to peak somewhere in the top half.
    vy: -Math.sqrt(2 * GRAVITY.rocket * view.h * between(r, 0.55, 0.8)),
    life: 3,
    // One gold rocket among the blue ones.
    color: i % 5 === 2 ? '#f3b229' : '#4f92ee',
    size: 3,
    angle: 0,
    spin: 0,
  }))
}

/** A ring of sparks where a rocket peaked. */
export function explode(at: { x: number; y: number }, n: number, r: Rand = Math.random): Particle[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + between(r, -0.08, 0.08)
    const speed = between(r, 160, 320)
    return {
      kind: 'spark' as const,
      x: at.x,
      y: at.y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      life: between(r, 0.9, 1.5),
      color: pick(r),
      size: between(r, 1.5, 3),
      angle: 0,
      spin: 0,
    }
  })
}

/** Confetti strips that start just above the screen. */
export function confetti(view: { w: number; h: number }, n: number, r: Rand = Math.random): Particle[] {
  return Array.from({ length: n }, () => ({
    kind: 'confetti' as const,
    x: between(r, 0, view.w),
    y: -between(r, 10, view.h * 0.15),
    vx: between(r, -60, 60),
    vy: between(r, 60, 180),
    life: between(r, 3.5, 5),
    color: pick(r),
    size: between(r, 6, 11),
    angle: between(r, 0, Math.PI * 2),
    spin: between(r, -8, 8),
  }))
}

/** One frame of `dt` seconds: gravity, a little air drag for sparks, and ageing. */
export function step(p: Particle, dt: number): Particle {
  let vx = p.vx
  let vy = p.vy + GRAVITY[p.kind] * dt
  if (p.kind === 'spark') {
    const drag = Math.max(0, 1 - 1.6 * dt)
    vx *= drag
    vy *= drag
  }
  if (p.kind === 'confetti') vy = Math.min(vy, CONFETTI_MAX_FALL)
  return {
    ...p,
    x: p.x + vx * dt,
    y: p.y + vy * dt,
    vx,
    vy,
    life: p.life - dt,
    angle: p.angle + p.spin * dt,
  }
}
