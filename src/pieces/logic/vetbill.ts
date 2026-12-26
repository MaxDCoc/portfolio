/**
 * How Michicho works out what an animal owes, from src/dominio/cuenta.ts of the project: only the
 * expenses a vet confirmed count, and a transfer only counts once whoever received it says so.
 */
export interface Transfer {
  id: number
  amount: number
  state: 'pending' | 'confirmed' | 'rejected'
}

export interface Balance {
  owed: number
  paid: number
  left: number
  /** Transferred, but nobody confirmed it yet: shown, and not discounted. */
  waiting: number
  /** From 0 to 100. It only gets to 100 when nothing is left. */
  percent: number
  covered: boolean
}

const sum = (list: readonly number[]) => list.reduce((a, b) => a + b, 0)

export function balance(expenses: readonly number[], transfers: readonly Transfer[]): Balance {
  const total = (state: Transfer['state']) => sum(transfers.filter((t) => t.state === state).map((t) => t.amount))
  const owed = sum(expenses)
  const paid = total('confirmed')
  const left = Math.max(0, owed - paid)
  const covered = owed > 0 && left === 0
  const percent = covered ? 100 : owed === 0 ? 0 : Math.min(99, Math.floor((1 - left / owed) * 100))
  return { owed, paid, left, waiting: total('pending'), percent, covered }
}

/** The vet's answer. A transfer that already has one keeps it. */
export const settle = (transfers: readonly Transfer[], id: number, arrived: boolean): Transfer[] =>
  transfers.map((t) => (t.id === id && t.state === 'pending' ? { ...t, state: arrived ? 'confirmed' : 'rejected' } : t))
