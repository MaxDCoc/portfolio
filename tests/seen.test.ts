import { describe, expect, it } from 'vitest'
import { latest } from '../src/lib/seen'

const sources = import.meta.glob('../src/**/*.{ts,tsx}', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>

describe('what is on the screen', () => {
  it('goes by the last notice when several arrive together', () => {
    expect(latest([{ isIntersecting: false }, { isIntersecting: true }]).isIntersecting).toBe(true)
    expect(latest([{ isIntersecting: true }, { isIntersecting: false }]).isIntersecting).toBe(false)
    expect(latest([{ isIntersecting: true }]).isIntersecting).toBe(true)
  })

  it('no observer reads only the first notice', () => {
    const first = Object.entries(sources).filter(([, code]) => /new IntersectionObserver\(\s*\(\[/.test(code))
    expect(first.map(([file]) => file)).toEqual([])
  })
})
