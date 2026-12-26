import { describe, expect, it } from 'vitest'
import { initialHealth, observe, POLICY, type HealthState } from '../src/pieces/logic/faro'
import { createStore, run } from '../src/pieces/logic/carpincho'
import { INTERVAL_MONTHS, daysUntil, nextService, toContact, urgency } from '../src/pieces/logic/climax'
import { costPerUse, levelOf, positionOf } from '../src/pieces/logic/cheprecio'
import { DEMO_DEBTS, minimums, onlyMinimums, plan } from '../src/pieces/logic/debts'
import { balance, settle } from '../src/pieces/logic/vetbill'
import { needs, register, room, suggest, type Family } from '../src/pieces/logic/shelter'
import { add, appNumbers, apply, callNext, nextFree, openDay, type Op } from '../src/pieces/logic/queue'
import { hotspotVisible } from '../src/lib/hotspot'
import { bid, open, tick } from '../src/pieces/logic/auction'

/** Applies a run of check results and returns every state and event, in order. */
function replay(results: boolean[], from: HealthState = initialHealth()) {
  let state = from
  const events: (string | null)[] = []
  for (const ok of results) {
    const step = observe(state, ok)
    state = step.state
    events.push(step.event)
  }
  return { state, events }
}

describe('faro: the incident state machine', () => {
  it('uses the thresholds of the real policy', () => {
    expect(POLICY).toEqual({ failureThreshold: 3, recoveryThreshold: 2 })
  })

  it('goes up on the first good check', () => {
    expect(replay([true]).state.status).toBe('up')
  })

  it('opens an incident on the third failure in a row, not before', () => {
    const { state, events } = replay([true, false, false])
    expect(state.status).toBe('up')
    expect(events).toEqual([null, null, null])
    const third = observe(state, false)
    expect(third.state.status).toBe('down')
    expect(third.event).toBe('opened')
  })

  it('does not flap: a good check in between resets the failure streak', () => {
    const { state, events } = replay([true, false, false, true, false, false])
    expect(state.status).toBe('up')
    expect(events.every((e) => e === null)).toBe(true)
  })

  it('resolves only after two good checks in a row', () => {
    const down = replay([true, false, false, false]).state
    const one = observe(down, true)
    expect(one.state.status).toBe('down')
    expect(one.event).toBeNull()
    const two = observe(one.state, true)
    expect(two.state.status).toBe('up')
    expect(two.event).toBe('resolved')
  })

  it('does not open a second incident while already down', () => {
    const { events } = replay([true, false, false, false, false, false])
    expect(events.filter((e) => e === 'opened')).toHaveLength(1)
  })
})

describe('carpincho: the commands, as redis-cli shows them', () => {
  const fresh = () => {
    let t = 0
    const store = createStore(() => t)
    return { store, advance: (ms: number) => (t += ms), cmd: (line: string) => run(store, line) }
  }

  it('answers PING and echoes a message', () => {
    const { cmd } = fresh()
    expect(cmd('PING')).toBe('PONG')
    expect(cmd('ping hola')).toBe('"hola"')
    expect(cmd('ECHO "dos palabras"')).toBe('"dos palabras"')
  })

  it('sets, reads and counts', () => {
    const { cmd } = fresh()
    expect(cmd('SET a 1')).toBe('OK')
    expect(cmd('INCR a')).toBe('(integer) 2')
    expect(cmd('INCRBY a 10')).toBe('(integer) 12')
    expect(cmd('DECR a')).toBe('(integer) 11')
    expect(cmd('GET a')).toBe('"11"')
    expect(cmd('GET nope')).toBe('(nil)')
    expect(cmd('APPEND a 0')).toBe('(integer) 3')
    expect(cmd('STRLEN a')).toBe('(integer) 3')
  })

  it('replies with the exact Redis errors', () => {
    const { cmd } = fresh()
    cmd('SET b x')
    expect(cmd('INCR b')).toBe('(error) ERR value is not an integer or out of range')
    expect(cmd('FOO')).toBe("(error) ERR unknown command 'FOO', with args beginning with: ")
    expect(cmd('FOO bar')).toBe("(error) ERR unknown command 'FOO', with args beginning with: 'bar' ")
    expect(cmd('GET')).toBe("(error) ERR wrong number of arguments for 'get' command")
    cmd('LPUSH l a b')
    expect(cmd('GET l')).toBe('(error) WRONGTYPE Operation against a key holding the wrong kind of value')
    expect(cmd('SET k v NX XX')).toBe('(error) ERR syntax error')
    expect(cmd('SET k v EX 0')).toBe("(error) ERR invalid expire time in 'set' command")
  })

  it('honours SET NX and XX', () => {
    const { cmd } = fresh()
    expect(cmd('SET k v XX')).toBe('(nil)')
    expect(cmd('SET k v NX')).toBe('OK')
    expect(cmd('SET k w NX')).toBe('(nil)')
    expect(cmd('GET k')).toBe('"v"')
  })

  it('expires keys on time, and TTL follows', () => {
    const { cmd, advance } = fresh()
    expect(cmd('TTL t')).toBe('(integer) -2')
    cmd('SET t v')
    expect(cmd('TTL t')).toBe('(integer) -1')
    expect(cmd('EXPIRE t 10')).toBe('(integer) 1')
    advance(4000)
    expect(cmd('TTL t')).toBe('(integer) 6')
    advance(7000)
    expect(cmd('GET t')).toBe('(nil)')
    expect(cmd('TTL t')).toBe('(integer) -2')
    cmd('SET p v EX 5')
    expect(cmd('PERSIST p')).toBe('(integer) 1')
    advance(10000)
    expect(cmd('GET p')).toBe('"v"')
  })

  it('handles lists, hashes and sets, and drops them when empty', () => {
    const { cmd } = fresh()
    expect(cmd('RPUSH q a b c')).toBe('(integer) 3')
    expect(cmd('LPUSH q z')).toBe('(integer) 4')
    expect(cmd('LRANGE q 0 -1')).toBe('1) "z"\n2) "a"\n3) "b"\n4) "c"')
    expect(cmd('LPOP q')).toBe('"z"')
    expect(cmd('RPOP q')).toBe('"c"')
    expect(cmd('LLEN q')).toBe('(integer) 2')
    expect(cmd('HSET h name carpincho lang go')).toBe('(integer) 2')
    expect(cmd('HGET h lang')).toBe('"go"')
    expect(cmd('HGETALL h')).toBe('1) "name"\n2) "carpincho"\n3) "lang"\n4) "go"')
    expect(cmd('HDEL h name lang')).toBe('(integer) 2')
    expect(cmd('EXISTS h')).toBe('(integer) 0')
    expect(cmd('SADD s a b a')).toBe('(integer) 2')
    expect(cmd('SISMEMBER s b')).toBe('(integer) 1')
    expect(cmd('SCARD s')).toBe('(integer) 2')
    expect(cmd('TYPE s')).toBe('set')
    expect(cmd('TYPE q')).toBe('list')
    expect(cmd('TYPE none')).toBe('none')
    expect(cmd('LRANGE none 0 -1')).toBe('(empty array)')
  })

  it('lists keys by pattern, deletes and flushes', () => {
    const { cmd } = fresh()
    cmd('MSET user:1 ana user:2 beto visits 3')
    expect(cmd('KEYS *')).toBe('1) "user:1"\n2) "user:2"\n3) "visits"')
    expect(cmd('KEYS user:?')).toBe('1) "user:1"\n2) "user:2"')
    expect(cmd('DBSIZE')).toBe('(integer) 3')
    expect(cmd('DEL user:1 nope')).toBe('(integer) 1')
    expect(cmd('FLUSHALL')).toBe('OK')
    expect(cmd('KEYS *')).toBe('(empty array)')
  })
})

describe('climax: the next maintenance date', () => {
  const iso = (d: Date) => d.toISOString().slice(0, 10)
  const day = (s: string) => new Date(`${s}T00:00:00Z`)

  it('uses the intervals of the real backend', () => {
    expect(INTERVAL_MONTHS).toEqual({ installation: 12, service: 18, repair: 3 })
  })

  it('adds months per service type', () => {
    expect(iso(nextService(day('2026-03-10'), 'installation'))).toBe('2027-03-10')
    expect(iso(nextService(day('2026-03-10'), 'service'))).toBe('2027-09-10')
    expect(iso(nextService(day('2026-03-10'), 'repair'))).toBe('2026-06-10')
  })

  it('clamps to the end of a shorter month, like relativedelta', () => {
    expect(iso(nextService(day('2026-01-31'), 'repair'))).toBe('2026-04-30')
    expect(iso(nextService(day('2027-08-31'), 'service'))).toBe('2029-02-28')
  })
})

describe('climax: the services to contact', () => {
  const day = (s: string) => new Date(`${s}T00:00:00Z`)
  const today = day('2026-12-13')

  it('counts whole days to the next visit, negative once it is late', () => {
    expect(daysUntil(day('2026-12-18'), today)).toBe(5)
    expect(daysUntil(day('2026-12-13'), today)).toBe(0)
    expect(daysUntil(day('2026-12-09'), today)).toBe(-4)
  })

  it('keeps the visits due within 30 days, late ones included, soonest first', () => {
    const items = [
      { id: 'a', next: day('2027-01-02') },
      { id: 'b', next: day('2027-01-12') },
      { id: 'c', next: day('2027-01-13') },
      { id: 'd', next: day('2026-12-01') },
    ]
    expect(toContact(items, today).map((i) => i.id)).toEqual(['d', 'a', 'b'])
  })

  it('labels a visit late, due within a week or later, as the app chips do', () => {
    expect(urgency(-1)).toBe('overdue')
    expect(urgency(0)).toBe('soon')
    expect(urgency(7)).toBe('soon')
    expect(urgency(8)).toBe('later')
  })
})

describe('cheprecio: what a product costs per use', () => {
  it('divides the price by what it brings or how long it lasts, with the figures the app shows', () => {
    expect(Math.round(costPerUse(727_272, 11))).toBe(66_116)
    expect(Math.round(costPerUse(2_805, 0.22))).toBe(12_750)
  })

  it('judges it with the limits of the app: 10% under the normal cost is good, 25% over is bad', () => {
    expect(levelOf(0.9)).toBe('good')
    expect(levelOf(0.91)).toBe('fair')
    expect(levelOf(1.24)).toBe('fair')
    expect(levelOf(1.25)).toBe('bad')
  })

  it('places half the normal cost at the start of the scale and twice at the end', () => {
    expect(positionOf(0.5)).toBe(0)
    expect(positionOf(1)).toBe(0.5)
    expect(positionOf(2)).toBe(1)
    expect(positionOf(0.1)).toBe(0)
    expect(positionOf(9)).toBe(1)
  })
})

describe('cuentas claras: the plan to get out of debt', () => {
  // The results come from the project itself, in its demo mode.
  it('pays the dearest debt first and matches the plan of the app', () => {
    const p = plan(DEMO_DEBTS, 241_141, 'avalanche')
    expect([p.months, Math.round(p.interest)]).toEqual([4, 66_111])
    expect(p.order).toEqual(['mercado-pago', 'naranja', 'banco', 'ruben'])
    // The months of the preview on the home page.
    expect(p.closes).toEqual([1, 3, 4, 4])
    expect([9, 226_316]).toEqual([plan(DEMO_DEBTS, 120_000, 'avalanche').months, Math.round(plan(DEMO_DEBTS, 120_000, 'avalanche').interest)])
    expect([3, 40_208]).toEqual([plan(DEMO_DEBTS, 320_000, 'avalanche').months, Math.round(plan(DEMO_DEBTS, 320_000, 'avalanche').interest)])
  })

  it('costs more to start with the smallest one', () => {
    const extra = (monthly: number) => Math.round(plan(DEMO_DEBTS, monthly, 'snowball').interest - plan(DEMO_DEBTS, monthly, 'avalanche').interest)
    expect([extra(241_141), extra(120_000), extra(320_000)]).toEqual([20_371, 27_214, 15_561])
  })

  it('takes a year and a half paying only the minimums', () => {
    expect(minimums(DEMO_DEBTS)).toBe(102_500)
    const p = onlyMinimums(DEMO_DEBTS)
    expect([p.months, Math.round(p.interest)]).toEqual([18, 394_189])
  })

  it('keeps the balance of every debt, from today to zero', () => {
    const p = plan(DEMO_DEBTS, 241_141, 'avalanche')
    expect(p.balances).toHaveLength(p.months + 1)
    expect(p.balances[0].reduce((a, b) => a + b)).toBe(835_700)
    expect(p.balances.at(-1)).toEqual([0, 0, 0, 0])
  })
})

describe('eike: a list that never repeats a number', () => {
  const day = () => openDay(12, 4, [{ number: 3, name: 'Juan' }])

  it('leaves numbers for the app evenly spread among those of the queue', () => {
    expect(appNumbers(12, 4)).toEqual([3, 6, 9, 12])
    expect(appNumbers(10, 3)).toEqual([3, 6, 10])
  })

  it('gives the queue its next free number, skipping the ones of the app', () => {
    let d = day()
    const given: number[] = []
    for (const [i, name] of ['Rosa', 'Marta', 'Pedro'].entries()) {
      const op = add(d, name, `op-${i}`)!
      given.push(op.number)
      d = apply(d, op)
    }
    expect(given).toEqual([1, 2, 4])
    expect(nextFree(d)).toBe(5)
  })

  it('calls the next person in the list, from the queue or from the app', () => {
    let d = apply(day(), add(day(), 'Rosa', 'a')!)
    d = apply(d, callNext(d, 'b')!)
    expect(d.current).toBe(1)
    d = apply(d, callNext(d, 'c')!)
    expect(d.current).toBe(3)
    expect(callNext(d, 'd')).toBeNull()
    // Whoever arrives now goes after the one inside.
    expect(nextFree(d)).toBe(4)
  })

  it('applies a change once, even if it is sent twice', () => {
    const ops: Op[] = [add(day(), 'Rosa', 'a')!, { id: 'b', type: 'call', number: 1 }]
    const once = ops.reduce(apply, day())
    expect([...ops, ...ops].reduce(apply, day())).toEqual(once)
  })

  it('stops when the queue has no numbers left', () => {
    let d = openDay(3, 1, [])
    d = apply(d, add(d, 'Rosa', 'a')!)
    d = apply(d, add(d, 'Marta', 'b')!)
    expect(add(d, 'Pedro', 'c')).toBeNull()
  })
})

describe('michicho: a debt only goes down when the vet says the money arrived', () => {
  const bill = [90_000, 280_000]

  it('does not count what nobody has confirmed yet', () => {
    const b = balance(bill, [
      { id: 1, amount: 145_000, state: 'confirmed' },
      { id: 2, amount: 95_000, state: 'pending' },
    ])
    expect(b).toEqual({ owed: 370_000, paid: 145_000, left: 225_000, waiting: 95_000, percent: 39, covered: false })
  })

  it('leaves out a transfer the vet did not find', () => {
    expect(balance(bill, [{ id: 1, amount: 95_000, state: 'rejected' }])).toMatchObject({ paid: 0, left: 370_000, waiting: 0, percent: 0 })
  })

  it('never shows 100% while something is still owed', () => {
    expect(balance(bill, [{ id: 1, amount: 369_999, state: 'confirmed' }])).toMatchObject({ percent: 99, covered: false })
    expect(balance(bill, [{ id: 1, amount: 400_000, state: 'confirmed' }])).toMatchObject({ percent: 100, left: 0, covered: true })
  })

  it('settles each transfer once, even if the vet taps twice', () => {
    const once = settle([{ id: 1, amount: 50_000, state: 'pending' }], 1, true)
    expect(once[0].state).toBe('confirmed')
    expect(settle(once, 1, false)).toEqual(once)
  })
})

describe('eden: places, needs and two phones that clash', () => {
  const tents = [
    { id: 1, places: 4 },
    { id: 2, places: 3 },
    { id: 3, places: 6 },
  ]
  const family = (id: string, adults: number, more: Partial<Family> = {}): Family => ({
    id, name: id, adults, children: 0, babies: 0, dogs: 0, cats: 0, ...more,
  })

  it('offers the tent with the tightest fit, and none if the family does not fit whole', () => {
    expect(suggest([], tents, 2)).toBe(2)
    expect(suggest([], tents, 4)).toBe(1)
    expect(suggest([], tents, 5)).toBe(3)
    expect(suggest([{ family: family('a', 2), tent: 3 }], tents, 5)).toBeNull()
  })

  it('works out what a day takes from who is there', () => {
    const camp = [
      { family: family('a', 2, { children: 1, babies: 1, dogs: 1, cats: 1 }), tent: 1 },
      { family: family('b', 1), tent: null },
    ]
    expect(needs(camp)).toEqual({ people: 5, drinking: 15, washing: 60, plates: 16, nappies: 6, petFood: 0.36 })
  })

  it('keeps a family that lost its place: it stays registered, without a tent', () => {
    const server = register([], tents, { family: family('Acuña', 3), tent: 2 })
    const late = register(server, tents, { family: family('Ojeda', 3), tent: 2 })
    expect(late).toHaveLength(2)
    expect(late[1]).toMatchObject({ family: { id: 'Ojeda' }, tent: null })
    expect(room(late, tents).find((t) => t.id === 2)).toMatchObject({ used: 3, free: 0 })
  })

  it('registers the same family once, and moves it if it gets a tent later', () => {
    const first = register([], tents, { family: family('Ojeda', 3), tent: null })
    expect(register(first, tents, { family: family('Ojeda', 3), tent: 1 })).toEqual([{ family: family('Ojeda', 3), tent: 1 }])
  })
})

describe('auction: bids and the automatic close', () => {
  it('takes a higher bid and rejects one that does not beat the price', () => {
    let a = open(0, 20_000, 100)
    a = bid(a, 'you', 100, 1000)
    expect(a.price).toBe(100)
    expect(a.leader).toBeNull()
    expect(a.log.at(-1)).toMatchObject({ kind: 'rejected', reason: 'low' })
    a = bid(a, 'you', 110, 2000)
    expect(a.price).toBe(110)
    expect(a.leader).toBe('you')
  })

  it('closes on its own when the time is up and names the winner', () => {
    let a = bid(open(0, 20_000, 100), 'you', 150, 1000)
    a = tick(a, 19_999)
    expect(a.closed).toBe(false)
    a = tick(a, 20_000)
    expect(a.closed).toBe(true)
    expect(a.log.at(-1)).toEqual({ kind: 'closed', winner: 'you', price: 150 })
  })

  it('accepts no bid after the close, even before the next tick', () => {
    const a = bid(open(0, 20_000, 100), 'you', 500, 25_000)
    expect(a.closed).toBe(true)
    expect(a.price).toBe(100)
    expect(a.log.at(-1)).toMatchObject({ kind: 'rejected', reason: 'closed' })
  })
})

describe('lockit: which hotspots can be seen', () => {
  it('shows a point inside the view that faces the camera', () => {
    expect(hotspotVisible({ x: 0, y: 0, z: 0.5 }, 1)).toBe(true)
  })

  it('hides a point outside the view, past the far plane or facing away', () => {
    expect(hotspotVisible({ x: 1.2, y: 0, z: 0.5 }, 1)).toBe(false)
    expect(hotspotVisible({ x: 0, y: 0, z: 1.2 }, 1)).toBe(false)
    expect(hotspotVisible({ x: 0, y: 0, z: 0.5 }, -0.1)).toBe(false)
  })
})
