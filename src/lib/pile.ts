/** The sums behind a pile of photos (components/PhotoPile.tsx). `order` lists them from top to bottom. */

export const toBack = (order: number[]): number[] => [...order.slice(1), order[0]]

/** Pixels per millisecond from which letting go counts as a throw. */
const THROW = 0.45
/** The share of the pile's width a photo has to travel to leave without being thrown. */
const FAR = 0.22

/** Which side a photo leaves by when it is let go (-1 left, 1 right), or 0 if it goes back to its place. */
export function flick(dx: number, speed: number, width: number): -1 | 0 | 1 {
  const side = dx < 0 ? -1 : 1
  if (Math.abs(speed) > THROW) return Math.sign(speed) === side ? side : 0
  return Math.abs(dx) > width * FAR ? side : 0
}

const LEAN = [-5, 4.5, -3.5, 6]

/** Where a photo rests: the top one nearly straight, the ones below turned enough to stick out. */
export function restAt(depth: number, photo: number): { x: number; y: number; rotation: number; scale: number } {
  const lean = LEAN[photo % LEAN.length]
  if (depth === 0) return { x: 0, y: 0, rotation: lean * 0.22, scale: 1 }
  return { x: Math.sign(lean) * 10 * depth, y: 3 * depth, rotation: lean, scale: 1 - depth * 0.03 }
}
