/**
 * What a product really costs, as ChePrecio works it out (mobile/src/lib/verdict.ts): the price is
 * divided by what it brings, or by the years it lasts, and compared with what is normal for its kind.
 */
export type Level = 'good' | 'fair' | 'bad'

/** Up to 10% less than normal is still normal, and more is forgiven upwards: there are different qualities. */
const GOOD = 0.9
const BAD = 1.25

/** `amount` is in litres or kilos for what gets used up, and in years for what lasts. */
export const costPerUse = (price: number, amount: number): number => price / amount

export const levelOf = (ratio: number): Level => (ratio <= GOOD ? 'good' : ratio >= BAD ? 'bad' : 'fair')

/** Half the normal cost sits at the far left (0) and twice at the far right (1). */
export const positionOf = (ratio: number): number => Math.min(1, Math.max(0, (Math.log2(ratio) + 1) / 2))

/** Where cheap ends and where expensive starts on that same scale. */
export const BOUNDS: [number, number] = [positionOf(GOOD), positionOf(BAD)]
