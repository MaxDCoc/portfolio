/**
 * The auction rule the piece plays out: a bid must beat the current price, and the auction closes
 * by itself when its time is up, the way the real platform closes it when the Redis key expires.
 * The log is structured so the page can word each line in either language.
 */
export type AuctionEvent =
  | { kind: 'bid'; who: string; amount: number }
  | { kind: 'rejected'; who: string; amount: number; reason: 'low' | 'closed' }
  | { kind: 'closed'; winner: string | null; price: number }

export interface Auction {
  price: number
  leader: string | null
  endsAt: number
  closed: boolean
  log: AuctionEvent[]
}

export const open = (now: number, durationMs: number, start: number): Auction => ({
  price: start,
  leader: null,
  endsAt: now + durationMs,
  closed: false,
  log: [],
})

export function tick(a: Auction, now: number): Auction {
  if (a.closed || now < a.endsAt) return a
  return { ...a, closed: true, log: [...a.log, { kind: 'closed', winner: a.leader, price: a.price }] }
}

export function bid(a: Auction, who: string, amount: number, now: number): Auction {
  const current = tick(a, now)
  if (current.closed) {
    return { ...current, log: [...current.log, { kind: 'rejected', who, amount, reason: 'closed' }] }
  }
  if (amount <= current.price) {
    return { ...current, log: [...current.log, { kind: 'rejected', who, amount, reason: 'low' }] }
  }
  return { ...current, price: amount, leader: who, log: [...current.log, { kind: 'bid', who, amount }] }
}
