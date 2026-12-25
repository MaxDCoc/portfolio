/**
 * Eike's list (lista/src/cola.ts and turnos/dominio), reduced to its two rules: the numbers of the day
 * are shared out between the queue and the app, so both can hand them out without talking to each other,
 * and every change carries its own id, so sending it twice does not apply it twice.
 */
export interface Turn {
  number: number
  name: string
  from: 'queue' | 'app'
}

export type Op = { id: string; type: 'add'; number: number; name: string } | { id: string; type: 'call'; number: number }

export interface Day {
  total: number
  /** The numbers only the app can give. */
  reserved: number[]
  turns: Turn[]
  /** Who is inside; 0 before the first one. */
  current: number
  /** The ids of the changes already applied. */
  applied: string[]
}

/** `app` numbers out of `total`, evenly spread through the day. */
export const appNumbers = (total: number, app: number): number[] =>
  Array.from({ length: app }, (_, k) => Math.floor((total * (k + 1)) / app))

export const openDay = (total: number, app: number, booked: { number: number; name: string }[]): Day => ({
  total,
  reserved: appNumbers(total, app),
  turns: booked.map((b) => ({ ...b, from: 'app' as const })),
  current: 0,
  applied: [],
})

/** The number the next person in the queue would get. */
export function nextFree(day: Day): number | undefined {
  const taken = new Set([...day.reserved, ...day.turns.map((t) => t.number)])
  for (let n = day.current + 1; n <= day.total; n++) if (!taken.has(n)) return n
}

export function add(day: Day, name: string, id: string): Extract<Op, { type: 'add' }> | null {
  const clean = name.trim().replace(/\s+/g, ' ')
  const number = nextFree(day)
  return clean && number ? { id, type: 'add', number, name: clean } : null
}

export const whoIsNext = (day: Day): Turn | undefined => day.turns.find((t) => t.number > day.current)

export function callNext(day: Day, id: string): Extract<Op, { type: 'call' }> | null {
  const next = whoIsNext(day)
  return next ? { id, type: 'call', number: next.number } : null
}

/** The day after a change. A change that was already applied leaves it as it is. */
export function apply(day: Day, op: Op): Day {
  if (day.applied.includes(op.id)) return day
  const applied = [...day.applied, op.id]
  if (op.type === 'call') return { ...day, current: op.number, applied }
  const turns = [...day.turns, { number: op.number, name: op.name, from: 'queue' as const }].sort((a, b) => a.number - b.number)
  return { ...day, turns, applied }
}
