import { describe, expect, it } from 'vitest'
import { clampToBoard, countAt, litCount, proximityWeight, scramble, wrapOffset } from '../src/lib/fx'

describe('fx: marquee offset wraps around half the track', () => {
  it('keeps an offset inside (-half, 0]', () => {
    expect(wrapOffset(-120, 100)).toBe(-20)
    expect(wrapOffset(-100, 100)).toBe(0)
    expect(wrapOffset(30, 100)).toBe(-70)
    expect(wrapOffset(-40, 100)).toBe(-40)
  })
  it('leaves the offset alone when the track has no width yet', () => {
    expect(wrapOffset(-40, 0)).toBe(-40)
  })
})

describe('fx: scramble reveals the text left to right', () => {
  const pick = () => '#'
  it('shows every character once all are revealed', () => {
    expect(scramble('Work', 4, pick)).toBe('Work')
    expect(scramble('Work', 9, pick)).toBe('Work')
  })
  it('replaces the characters not revealed yet and keeps spaces', () => {
    expect(scramble('Track record', 2, pick)).toBe('Tr### ######')
    expect(scramble('Work', 0, pick)).toBe('####')
  })
})

describe('fx: letter weight swells near the pointer', () => {
  it('is the heaviest right under the pointer', () => {
    expect(proximityWeight(0, 200, 500, 800)).toBe(800)
  })
  it('is the resting weight at and past the radius', () => {
    expect(proximityWeight(200, 200, 500, 800)).toBe(500)
    expect(proximityWeight(450, 200, 500, 800)).toBe(500)
  })
  it('falls off smoothly in between', () => {
    const mid = proximityWeight(100, 200, 500, 800)
    expect(mid).toBeGreaterThan(500)
    expect(mid).toBeLessThan(800)
    expect(proximityWeight(50, 200, 500, 800)).toBeGreaterThan(mid)
  })
})

describe('fx: stickers stay on their board', () => {
  it('lets a sticker hang over each edge by the slack, no further', () => {
    expect(clampToBoard({ x: -90, y: 500 }, { w: 100, h: 60 }, { w: 800, h: 400 }, 20)).toEqual({ x: -20, y: 360 })
    expect(clampToBoard({ x: 300, y: 120 }, { w: 100, h: 60 }, { w: 800, h: 400 }, 20)).toEqual({ x: 300, y: 120 })
  })
})

describe('fx: count up to a real figure', () => {
  it('starts at zero and lands exactly on the target', () => {
    expect(countAt(210000, 0)).toBe(0)
    expect(countAt(210000, 1)).toBe(210000)
    expect(countAt(48, 1.4)).toBe(48)
  })
  it('eases out, so it is past half way at the midpoint', () => {
    expect(countAt(100, 0.5)).toBeGreaterThan(50)
    expect(countAt(100, 0.5)).toBeLessThan(100)
  })
})

describe('fx: words light up with the scroll', () => {
  it('lights none before and all after the paragraph', () => {
    expect(litCount(-0.2, 30)).toBe(0)
    expect(litCount(0, 30)).toBe(0)
    expect(litCount(1, 30)).toBe(30)
    expect(litCount(1.3, 30)).toBe(30)
  })
  it('lights them in proportion in between', () => {
    expect(litCount(0.5, 30)).toBe(15)
  })
})
