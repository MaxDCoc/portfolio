/**
 * The photos of the hero. Slide 0 is the portrait: it stands on the orange door and has no frame.
 * The others are framed photos that rise over the door, one over the other.
 */

/** How long each one stays, in milliseconds. */
export const HOLD = { main: 6500, other: 4800 }
/** How long a change takes. The same figure as --hero-turn in hero.css. */
export const TURN = 1000

export const nextSlide = (at: number, count: number): number => (at + 1) % count

/** on: in view. under: in view until the new one has covered it. leaving: rolls up. off: put away. */
export type Layer = 'on' | 'under' | 'leaving' | 'off'

export function layerOf(slide: number, { at, from }: { at: number; from: number | null }): Layer {
  if (slide === at) return 'on'
  if (slide !== from) return 'off'
  return at === 0 ? 'leaving' : 'under'
}
