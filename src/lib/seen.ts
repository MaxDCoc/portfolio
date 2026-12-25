/**
 * The state an element is in now, from the notices of an IntersectionObserver that watches only it.
 * On a busy computer the browser hands over several notices at once ("out of sight", "in sight"),
 * oldest first: reading the first one would leave a video still, or the 3D locker undrawn, for good.
 */
export const latest = <T>(entries: readonly T[]): T => entries[entries.length - 1]
