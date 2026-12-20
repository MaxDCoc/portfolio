import { describe, expect, it } from 'vitest'
import { GAP, nextTurn, REST, type Turn } from '../src/lib/turns'

const card = (at: number, extra?: Partial<Turn>): Turn => ({ visible: true, covered: false, at, ...extra })

/** Runs the grid for `ms` from a first play of every card at 0, and returns who played and when. */
function watch(cards: Turn[], ms: number): { who: number; when: number }[] {
  const played: { who: number; when: number }[] = []
  for (let now = 0; now <= ms; now += 1000) {
    const who = nextTurn(cards, now)
    if (who < 0) continue
    cards[who].at = now
    played.push({ who, when: now })
  }
  return played
}

describe('the turns of the previews', () => {
  it('lets a preview rest before it plays again', () => {
    expect(nextTurn([card(0)], REST - 1)).toBe(-1)
    expect(nextTurn([card(0)], REST)).toBe(0)
  })

  it('gives the turn to the one that has rested longest', () => {
    expect(nextTurn([card(4000), card(1000), card(2000)], 60_000)).toBe(1)
  })

  it('never starts two close together, even when all of them first played at once', () => {
    const played = watch([card(0), card(0), card(0), card(0)], 120_000)
    expect(new Set(played.map((p) => p.who)).size).toBe(4)
    for (let i = 1; i < played.length; i++) expect(played[i].when - played[i - 1].when).toBeGreaterThanOrEqual(GAP)
  })

  it('keeps a lone card, as on a phone, from going round and round', () => {
    const played = watch([card(0)], 60_000)
    expect(played.length).toBeLessThanOrEqual(Math.floor(60_000 / REST))
  })

  it('skips cards out of sight', () => {
    expect(nextTurn([card(0, { visible: false })], 60_000)).toBe(-1)
    expect(nextTurn([card(0, { visible: false }), card(10)], 60_000)).toBe(1)
  })

  it('keeps the rest still while a video is open, so only one thing moves', () => {
    expect(nextTurn([card(0), card(0, { covered: true })], 60_000)).toBe(-1)
    expect(nextTurn([card(0), card(0, { covered: true, visible: false })], 60_000)).toBe(0)
  })
})
