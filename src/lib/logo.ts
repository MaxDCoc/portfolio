/**
 * Max's logo: a five pointed star (Boca) whose points carry drill stripes (Gurren Lagann), a
 * small web behind its center (Spider-Man), and the MHC ligature cut out of it. The C closes like
 * a drill tip. One geometry, two variants:
 *   full  the nav and any size where the letters read
 *   mark  the favicon: the star and its stripes, no letters and no web
 * The colors belong to the logo, not to the page theme, so the markup uses no CSS variables.
 * Built as a string so vite.config.ts can serve the favicon from this same source.
 */
const TILE = '#0E1014'
const STAR = '#FF8719'
const CX = 32
const CY = 35
const OUTER = 29
const INNER = 13

const LIGATURE = [
  'M20.5 41 V29.5 L25 35 L29.5 29.5 V41',
  'M29.5 35.2 H36.5',
  'M36.5 29.5 V41 M36.5 29.5 L45 32.5 M36.5 41 L45 38',
]

const r2 = (n: number) => Math.round(n * 100) / 100
const polygon = (pts: [number, number][]) => 'M' + pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join(' L') + ' Z'

export const STAR_POINTS: [number, number][] = Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 5
  const r = i % 2 ? INNER : OUTER
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)]
})
const STAR_PATH = polygon(STAR_POINTS)

/** Diagonal grooves across each point, like the flutes of a drill bit. */
function stripes(width: number): string {
  const lines: string[] = []
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const q = a + Math.PI / 2 + 0.55
    for (let t = 19; t <= 27; t += 4.4) {
      const x = CX + t * Math.cos(a)
      const y = CY + t * Math.sin(a)
      lines.push(`M${r2(x - 9 * Math.cos(q))} ${r2(y - 9 * Math.sin(q))} L${r2(x + 9 * Math.cos(q))} ${r2(y + 9 * Math.sin(q))}`)
    }
  }
  return `<path d="${lines.join(' ')}" stroke="${TILE}" stroke-width="${width}"/>`
}

/** A small web around the center: ten spokes and four sagging rings. */
function web(): string {
  const R = 22
  const n = 10
  const off = 0.31
  const spokes = Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n + off
    return `M${CX} ${CY} L${r2(CX + R * Math.cos(a))} ${r2(CY + R * Math.sin(a))}`
  })
  const rings = [1, 2, 3, 4].map((k) => {
    const rr = (R * k) / 4.3
    const pts: [number, number][] = []
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n + off
      const b = a + Math.PI / n
      pts.push([CX + rr * Math.cos(a), CY + rr * Math.sin(a)])
      pts.push([CX + rr * 0.88 * Math.cos(b), CY + rr * 0.88 * Math.sin(b)])
    }
    return polygon(pts)
  })
  return `<path d="${[...spokes, ...rings].join(' ')}" fill="none" stroke="${STAR}" stroke-opacity="0.5" stroke-width="0.6"/>`
}

/** `tile: false` leaves out the dark square, so the star sits straight on the page (the nav). */
export function logoSvg(variant: 'full' | 'mark', id = 'mhc', { tile: withTile = true } = {}): string {
  const open = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
  const tile = withTile ? `<rect width="64" height="64" rx="14" fill="${TILE}"/>` : ''
  const clip = `<clipPath id="${id}-star"><path d="${STAR_PATH}"/></clipPath>`

  if (variant === 'mark') {
    return `${open}<defs>${clip}</defs>${tile}<path d="${STAR_PATH}" fill="${STAR}"/><g clip-path="url(#${id}-star)">${stripes(2)}</g></svg>`
  }

  const letters = LIGATURE.map((d) => `<path d="${d}"/>`).join('')
  const mask =
    `<mask id="${id}-letters" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">` +
    `<path d="${STAR_PATH}" fill="#fff"/>` +
    `<g fill="none" stroke="#000" stroke-width="2.7" stroke-linecap="butt" stroke-linejoin="miter">${letters}</g>` +
    `</mask>`
  return (
    // Without the square, the web would poke out between the points; clipped, it shows only through the letters.
    `${open}<defs>${clip}${mask}</defs>${tile}${withTile ? web() : `<g clip-path="url(#${id}-star)">${web()}</g>`}` +
    `<g mask="url(#${id}-letters)"><path d="${STAR_PATH}" fill="${STAR}"/><g clip-path="url(#${id}-star)">${stripes(1.8)}</g></g></svg>`
  )
}
