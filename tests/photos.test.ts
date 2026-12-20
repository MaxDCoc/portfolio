import { describe, expect, it } from 'vitest'
import { statSync } from 'node:fs'
import { HERO_PHOTOS } from '../src/content/heroPhotos'
import { AWARDS, type Print } from '../src/content/awards'
import { shot } from '../src/lib/assets'
import { filmOf } from '../src/lib/films'
import { HOLD, layerOf, nextSlide } from '../src/lib/slides'
import { flick, restAt, toBack } from '../src/lib/pile'

describe('the photos of the hero', () => {
  it('go round and come back to the main one', () => {
    expect(nextSlide(0, 4)).toBe(1)
    expect(nextSlide(3, 4)).toBe(0)
  })

  it('leave the main photo up the longest', () => {
    expect(HOLD.main).toBeGreaterThan(HOLD.other)
  })

  it('cover the one before, which stays underneath until then', () => {
    expect(layerOf(2, { at: 2, from: 1 })).toBe('on')
    expect(layerOf(1, { at: 2, from: 1 })).toBe('under')
    expect(layerOf(3, { at: 2, from: 1 })).toBe('off')
  })

  it('roll up when the turn goes back to the main photo, which has no frame of its own to cover them', () => {
    expect(layerOf(3, { at: 0, from: 3 })).toBe('leaving')
    expect(layerOf(0, { at: 0, from: 3 })).toBe('on')
  })

  it('show nothing but the main photo at the start', () => {
    expect(layerOf(0, { at: 0, from: null })).toBe('on')
    for (const i of [1, 2, 3]) expect(layerOf(i, { at: 0, from: null })).toBe('off')
  })
})

describe('a pile of photos', () => {
  it('sends the top one to the back, and every photo gets its turn', () => {
    let order = [0, 1, 2]
    const seen = new Set<number>()
    for (let i = 0; i < 3; i++) {
      seen.add(order[0])
      order = toBack(order)
    }
    expect(seen.size).toBe(3)
    expect(order).toEqual([0, 1, 2])
  })

  it('lets a photo go when it is dragged far enough, or thrown', () => {
    expect(flick(220, 0, 600)).toBe(1)
    expect(flick(-220, 0, 600)).toBe(-1)
    expect(flick(40, 0.9, 600)).toBe(1)
    expect(flick(-40, -0.9, 600)).toBe(-1)
  })

  it('takes it back after a short drag, or one that was undone at the end', () => {
    expect(flick(60, 0, 600)).toBe(0)
    expect(flick(60, -0.9, 600)).toBe(0)
  })

  it('keeps the top photo almost straight and lets the ones below stick out', () => {
    const rest = [0, 1, 2].map((depth) => restAt(depth, depth))
    expect(Math.abs(rest[0].rotation)).toBeLessThanOrEqual(1.5)
    expect(Math.abs(rest[1].rotation)).toBeGreaterThan(Math.abs(rest[0].rotation))
    expect(rest[2].scale).toBeLessThan(rest[1].scale)
  })
})

describe('the photos themselves', () => {
  const prints = AWARDS.flatMap((a): Print[] => a.prints)
  const all = [...HERO_PHOTOS, ...prints]

  it('all have a file, and their real proportions, so nothing jumps while they load', () => {
    for (const p of all) {
      if ('film' in p && p.film) {
        expect(filmOf(p.film), p.film).toBeDefined()
        continue
      }
      const img = shot(p.shot as string)
      expect(img, p.shot).toBeDefined()
      expect([img!.width, img!.height], p.shot).not.toEqual([4, 3])
    }
  })

  it('say what they show, in both languages', () => {
    for (const p of all) {
      for (const lang of ['en', 'es'] as const) expect(p.alt[lang].length, p.alt.en).toBeGreaterThan(20)
    }
    for (const p of prints) for (const lang of ['en', 'es'] as const) expect(p.note[lang]).toMatch(/\.$/)
  })

  it('fit the two lines of the display', () => {
    for (const p of HERO_PHOTOS) {
      for (const lang of ['en', 'es'] as const) for (const line of p.plate[lang]) expect(line.length, line).toBeLessThanOrEqual(22)
    }
  })

  it('come with a light film, without sound or data of the phone', () => {
    const size = statSync('src/assets/events/huawei-medals.mp4').size
    expect(size).toBeLessThan(700_000)
  })

  it('give every award something to look through', () => {
    expect(AWARDS.map((a) => a.id)).toEqual(['huawei', 'inaria', 'conaiisi', 'rally'])
    for (const a of AWARDS) expect(a.prints.length, a.id).toBeGreaterThan(1)
  })
})
