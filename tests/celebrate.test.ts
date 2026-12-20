import { describe, expect, it } from 'vitest'
import { BOCA_BLUE, BOCA_GOLD, confetti, explode, launch, step } from '../src/lib/celebrate'
import { isTap } from '../src/lib/fx'
import { UI } from '../src/content/ui'

// A fixed sequence instead of Math.random, so every run builds the same particles.
const seq = () => {
  let s = 7
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

describe('stickers: a tap is not a drag', () => {
  it('counts a press that barely moves as a tap', () => {
    expect(isTap({ x: 10, y: 10 }, { x: 13, y: 12 })).toBe(true)
  })
  it('counts a press that travels as a drag', () => {
    expect(isTap({ x: 10, y: 10 }, { x: 30, y: 10 })).toBe(false)
  })
})

describe('stickers: every sticker has a story', () => {
  it('gives each sticker a fact, except Boca, which celebrates', () => {
    for (const lang of ['en', 'es'] as const) {
      for (const s of UI[lang].fx.stickers) {
        if (s.boca) expect(s.fact, s.text).toBeUndefined()
        else expect(s.fact?.length, s.text).toBeGreaterThan(10)
      }
      expect(UI[lang].fx.stickers.filter((s) => s.boca)).toHaveLength(1)
      expect(UI[lang].fx.iconFacts).toHaveLength(3)
    }
  })
})

describe('Boca celebration: rockets and confetti in blue and gold', () => {
  const view = { w: 1200, h: 800 }

  it('uses the two colours of the flag Max gave, and no other', () => {
    expect([BOCA_BLUE, BOCA_GOLD]).toEqual(['#0000ff', '#ffc000'])
    const r = seq()
    const all = [...launch(view, 5, r), ...confetti(view, 80, r), ...explode({ x: 600, y: 200 }, 40, r)]
    expect(all.length).toBe(125)
    for (const p of all) expect([BOCA_BLUE, BOCA_GOLD]).toContain(p.color)
  })

  it('is mostly blue, with gold as the accent', () => {
    const r = seq()
    for (const burst of [explode({ x: 600, y: 200 }, 400, r), launch(view, 5, r)]) {
      const blue = burst.filter((p) => p.color === BOCA_BLUE).length / burst.length
      expect(blue).toBeGreaterThan(0.7)
      expect(blue).toBeLessThan(0.9)
    }
  })

  it('makes every piece of confetti a blue flag, big enough for its gold band to show', () => {
    for (const p of confetti(view, 100, seq())) {
      expect(p.color).toBe(BOCA_BLUE)
      expect(p.size).toBeGreaterThanOrEqual(9)
    }
  })

  it('fires rockets upward from the bottom edge', () => {
    for (const p of launch(view, 5, seq())) {
      expect(p.kind).toBe('rocket')
      expect(p.y).toBeGreaterThanOrEqual(view.h)
      expect(p.vy).toBeLessThan(0)
    }
  })

  it('pulls particles down and ages them until they expire', () => {
    const [p] = confetti(view, 1, seq())
    const later = step(p, 0.5)
    expect(later.vy).toBeGreaterThan(p.vy)
    expect(later.life).toBeLessThan(p.life)
    let q = p
    for (let i = 0; i < 400 && q.life > 0; i++) q = step(q, 0.05)
    expect(q.life).toBeLessThanOrEqual(0)
  })

  it('bursts a sparkle ring around where the rocket peaked', () => {
    const sparks = explode({ x: 600, y: 200 }, 40, seq())
    expect(sparks.every((s) => s.kind === 'spark' && s.x === 600 && s.y === 200)).toBe(true)
    const left = sparks.filter((s) => s.vx < 0).length
    expect(left).toBeGreaterThan(10)
    expect(left).toBeLessThan(30)
  })
})
