/**
 * The plan to get out of debt of Cuentas claras (src/servicios/deudas/plan.py), month by month: every
 * debt gets its minimum, what is left goes whole to the first one in line, and then the interest runs
 * on whatever is still owed. Amounts are kept in cents, so the sums are exact.
 */
export type Method = 'avalanche' | 'snowball'

export interface Debt {
  id: string
  /** In pesos. */
  balance: number
  /** Nominal yearly rate, in percent. Zero for money borrowed without interest. */
  rate: number
  minimum: number
}

export interface Plan {
  months: number
  interest: number
  /** The debts in the line they are paid in. */
  order: string[]
  /** The month each one reaches zero, in the same order as `order`. */
  closes: number[]
  /** What is owed on each debt, from today to the last month, in the same order as `order`. */
  balances: number[][]
}

/** The invented debts of the project's demo mode. */
export const DEMO_DEBTS: Debt[] = [
  { id: 'naranja', balance: 412_300, rate: 96, minimum: 41_800 },
  { id: 'banco', balance: 268_000, rate: 62, minimum: 32_500 },
  { id: 'mercado-pago', balance: 95_400, rate: 115, minimum: 18_200 },
  { id: 'ruben', balance: 60_000, rate: 0, minimum: 10_000 },
]

const MAX_MONTHS = 600

export const minimums = (debts: Debt[]): number => debts.reduce((sum, d) => sum + Math.min(d.minimum, d.balance), 0)

function run(debts: Debt[], monthly: number, method: Method, extra: boolean): Plan {
  // Avalanche keeps its order all the way; snowball looks for the smallest balance again every month.
  const line = [...debts].sort((a, b) => (method === 'avalanche' ? b.rate - a.rate : a.balance - b.balance))
  const owed = line.map((d) => d.balance * 100)
  const closes = line.map(() => 0)
  const balances = [owed.map((c) => c / 100)]
  let interest = 0
  let month = 0
  while (owed.some((c) => c > 0) && month < MAX_MONTHS) {
    month++
    let left = monthly * 100
    const pay = (i: number, most: number) => {
      const amount = Math.min(owed[i], most, left)
      owed[i] -= amount
      left -= amount
    }
    line.forEach((d, i) => pay(i, d.minimum * 100))
    if (extra) {
      const first = line.map((_, i) => i)
      if (method === 'snowball') first.sort((a, b) => owed[a] - owed[b])
      for (const i of first) pay(i, left)
    }
    line.forEach((d, i) => {
      if (owed[i] > 0) {
        const cost = Math.round((owed[i] * d.rate) / 1200)
        owed[i] += cost
        interest += cost
      } else if (!closes[i]) closes[i] = month
    })
    balances.push(owed.map((c) => c / 100))
  }
  return { months: month, interest: interest / 100, order: line.map((d) => d.id), closes, balances }
}

export const plan = (debts: Debt[], monthly: number, method: Method): Plan => run(debts, monthly, method, true)

/** Paying only the minimum of each: what a closed debt frees does not go to the next one. */
export const onlyMinimums = (debts: Debt[]): Plan => run(debts, minimums(debts), 'avalanche', false)
