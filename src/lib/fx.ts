/**
 * Small, pure helpers behind the page's motion details. They hold the arithmetic so it can be
 * tested; the components only read the DOM and write transforms.
 */

/** Keeps a marquee offset inside (-half, 0], so the doubled track loops without a seam. */
export function wrapOffset(x: number, half: number): number {
  if (half <= 0) return x
  let v = x % half
  if (v > 0) v -= half
  return v === 0 ? 0 : v
}

/** The first `revealed` characters show as they are, the rest come from `pick`. Spaces stay. */
export function scramble(text: string, revealed: number, pick: (i: number) => string): string {
  let out = ''
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    out += ch === ' ' || i < revealed ? ch : pick(i)
  }
  return out
}

/** Font weight for a letter `dist` pixels from the pointer: `max` under it, `min` from `radius` on. */
export function proximityWeight(dist: number, radius: number, min: number, max: number): number {
  if (dist >= radius) return min
  const k = 0.5 + 0.5 * Math.cos((Math.max(0, dist) / radius) * Math.PI)
  return Math.round(min + (max - min) * k)
}

interface Point {
  x: number
  y: number
}
interface Size {
  w: number
  h: number
}

/** Keeps a dragged sticker on its board; it may hang over an edge by `slack` pixels. */
export function clampToBoard(p: Point, item: Size, board: Size, slack: number): Point {
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
  return {
    x: clamp(p.x, -slack, board.w - item.w + slack),
    y: clamp(p.y, -slack, board.h - item.h + slack),
  }
}

/** The value a counter shows at `progress` (0 to 1) on its way to `target`, easing out. */
export function countAt(target: number, progress: number): number {
  const p = Math.min(1, Math.max(0, progress))
  return Math.round(target * (1 - Math.pow(1 - p, 3)))
}

/** How many of `total` words are lit when the reader is `progress` (0 to 1) through the text. */
export function litCount(progress: number, total: number): number {
  return Math.round(Math.min(1, Math.max(0, progress)) * total)
}

/** A press that ends within `slop` pixels of where it started is a tap, not a drag. */
export function isTap(start: Point, end: Point, slop = 6): boolean {
  return Math.hypot(end.x - start.x, end.y - start.y) <= slop
}
