/** The front face of the locker's walls, in the model's units (metres). */
export const Z_FRONT = 0.0475

/**
 * The board of the QR scanner ends exactly at the front face of the wall. Two surfaces in the same
 * plane flicker, because the renderer cannot tell which one is in front, so the scanner stands out
 * two millimetres, like the screen and the keypad beside it.
 */
const RAISED: { match: RegExp; by: number }[] = [{ match: /^QR_/, by: 0.002 }]

/** How far a part of the panel is moved to the front. */
export const raisedBy = (name: string): number => RAISED.find((r) => r.match.test(name))?.by ?? 0
