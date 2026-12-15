import { describe, expect, it } from 'vitest'
import { logoSvg, STAR_POINTS } from '../src/lib/logo'

const LIGATURE = [
  'M20.5 41 V29.5 L25 35 L29.5 29.5 V41',
  'M29.5 35.2 H36.5',
  'M36.5 29.5 V41 M36.5 29.5 L45 32.5 M36.5 41 L45 38',
]

describe('the MHC logo', () => {
  it('is a five pointed star: ten points', () => {
    expect(STAR_POINTS).toHaveLength(10)
  })

  it('cuts the MHC ligature out of the star in the full version', () => {
    const svg = logoSvg('full', 'nav')
    for (const d of LIGATURE) expect(svg, d).toContain(d)
    expect(svg).toMatch(/<mask id="nav-/)
    expect(svg).toContain('mask="url(#nav-')
  })

  it('drops the letters and the web in the favicon version', () => {
    const svg = logoSvg('mark')
    expect(svg).not.toContain('<mask')
    expect(svg).not.toContain(LIGATURE[0])
    expect(svg).not.toContain('stroke-opacity')
  })

  it('keeps its own colors in both themes', () => {
    for (const v of ['full', 'mark'] as const) {
      const svg = logoSvg(v)
      expect(svg).not.toContain('var(')
      expect(svg).toContain('#0E1014')
      expect(svg).toContain('#FF8719')
      expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"')).toBe(true)
    }
  })

  it('gives each copy its own ids, so two logos on a page never share a mask', () => {
    const ids = (s: string) => [...s.matchAll(/id="([^"]+)"/g)].map((m) => m[1])
    const a = ids(logoSvg('full', 'a'))
    const b = ids(logoSvg('full', 'b'))
    expect(a.length).toBeGreaterThan(0)
    expect(a.some((id) => b.includes(id))).toBe(false)
  })

  it('drops the dark square when asked, so the star sits on the page', () => {
    const svg = logoSvg('full', 'nav', { tile: false })
    expect(svg).not.toContain('<rect')
    expect(svg).toContain('#FF8719')
    expect(logoSvg('full', 'nav')).toContain('<rect')
  })

  it('keeps the web inside the star when there is no square, so the outline stays clean', () => {
    const svg = logoSvg('full', 'nav', { tile: false })
    expect(svg).toMatch(/<g clip-path="url\(#nav-star\)"><path d="[^"]*" fill="none" stroke="#FF8719" stroke-opacity/)
    expect(logoSvg('full', 'nav')).not.toMatch(/<g clip-path="url\(#nav-star\)"><path d="[^"]*" fill="none"/)
  })
})
