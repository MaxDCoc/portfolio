/**
 * Where the squirrel's eyes go: the offset from looking straight ahead, inside a circle of radius 1.
 * `dx` and `dy` go from the face to what it looks at, in pixels; from `reach` on, the eyes are at their edge.
 */
export function gaze(dx: number, dy: number, reach: number): { x: number; y: number } {
  const far = Math.max(Math.hypot(dx, dy), reach)
  return { x: dx / far, y: dy / far }
}

/**
 * The scroll position once a message is sent: from the squirrel's ears down, so its party is seen.
 * If the thanks would not fit under it, they win. All in page pixels.
 */
export function thanksScroll({ top, bottom, viewport, nav }: { top: number; bottom: number; viewport: number; nav: number }): number {
  return Math.max(top - nav, bottom - viewport)
}
