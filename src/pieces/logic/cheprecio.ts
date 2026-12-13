/**
 * ChePrecio stores how far a scanned price sits from the market mean as percentage_diff, a
 * numeric(5,2) where 25 means 25% more expensive (backend/src/entities/scan.entity.ts).
 */
export function percentDiff(priceCents: number, meanCents: number): number {
  return Math.round(((priceCents - meanCents) / meanCents) * 10_000) / 100
}
