import { describe, expect, it } from 'vitest'
import { gaze, thanksScroll } from '../src/lib/gaze'

describe('the eyes of the squirrel', () => {
  it('look straight ahead at what is right in front', () => {
    expect(gaze(0, 0, 400)).toEqual({ x: 0, y: 0 })
  })

  it('turn towards the pointer, more the further it is', () => {
    const near = gaze(100, 0, 400)
    const far = gaze(300, 0, 400)
    expect(near.x).toBeGreaterThan(0)
    expect(far.x).toBeGreaterThan(near.x)
    expect(gaze(0, -200, 400)).toEqual({ x: 0, y: -0.5 })
  })

  it('never leave the eye, however far the pointer goes, and keep its direction', () => {
    const { x, y } = gaze(-3000, 4000, 400)
    expect(Math.hypot(x, y)).toBeCloseTo(1)
    expect(x).toBeCloseTo(-0.6)
    expect(y).toBeCloseTo(0.8)
  })
})

describe('where the page goes when a message is sent', () => {
  it('shows the squirrel from the ears down when everything fits', () => {
    expect(thanksScroll({ top: 2000, bottom: 2500, viewport: 900, nav: 80 })).toBe(1920)
  })

  it('keeps the thanks on the screen when both do not fit', () => {
    expect(thanksScroll({ top: 2000, bottom: 3000, viewport: 800, nav: 80 })).toBe(2200)
  })
})
