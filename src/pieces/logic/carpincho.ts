/**
 * An in-browser stand-in for the commands carpincho implements (the "Supported commands" table of
 * its README), with the same replies and error texts as Redis, printed the way redis-cli prints
 * them. It is a simulation for the page, not the Go server.
 */
type Value =
  | { type: 'string'; v: string }
  | { type: 'list'; v: string[] }
  | { type: 'hash'; v: Map<string, string> }
  | { type: 'set'; v: Set<string> }

interface Entry {
  value: Value
  /** Absolute time in ms, or null when the key does not expire. */
  expiresAt: number | null
}

export interface Store {
  readonly data: Map<string, Entry>
  readonly now: () => number
}

export const createStore = (now: () => number = Date.now): Store => ({ data: new Map(), now })

type Reply =
  | { t: 'simple'; v: string }
  | { t: 'bulk'; v: string | null }
  | { t: 'int'; v: number }
  | { t: 'array'; v: (string | null)[] }

const ok: Reply = { t: 'simple', v: 'OK' }
const int = (v: number): Reply => ({ t: 'int', v })
const bulk = (v: string | null): Reply => ({ t: 'bulk', v })
const array = (v: (string | null)[]): Reply => ({ t: 'array', v })

/** Thrown by a command to reply with an error; `run` turns it into "(error) ...". */
class Fail extends Error {}

const WRONGTYPE = 'WRONGTYPE Operation against a key holding the wrong kind of value'
const NOT_INT = 'ERR value is not an integer or out of range'
const SYNTAX = 'ERR syntax error'

function quote(s: string): string {
  return `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n')}"`
}

function format(r: Reply): string {
  switch (r.t) {
    case 'simple':
      return r.v
    case 'bulk':
      return r.v === null ? '(nil)' : quote(r.v)
    case 'int':
      return `(integer) ${r.v}`
    case 'array':
      return r.v.length === 0
        ? '(empty array)'
        : r.v.map((s, i) => `${i + 1}) ${s === null ? '(nil)' : quote(s)}`).join('\n')
  }
}

/** Splits a line like redis-cli does: spaces separate words, quotes group them. */
function tokenize(line: string): string[] | null {
  const out: string[] = []
  let i = 0
  while (i < line.length) {
    while (i < line.length && /\s/.test(line[i])) i++
    if (i >= line.length) break
    let word = ''
    const q = line[i]
    if (q === '"' || q === "'") {
      i++
      let closed = false
      while (i < line.length) {
        const c = line[i]
        if (c === '\\' && q === '"' && i + 1 < line.length) {
          const n = line[i + 1]
          word += n === 'n' ? '\n' : n
          i += 2
        } else if (c === q) {
          closed = true
          i++
          break
        } else {
          word += c
          i++
        }
      }
      if (!closed || (i < line.length && !/\s/.test(line[i]))) return null
    } else {
      while (i < line.length && !/\s/.test(line[i])) word += line[i++]
    }
    out.push(word)
  }
  return out
}

function parseInt64(s: string): number {
  if (!/^-?\d+$/.test(s)) throw new Fail(NOT_INT)
  const n = Number(s)
  if (!Number.isSafeInteger(n)) throw new Fail(NOT_INT)
  return n
}

function lookup(s: Store, key: string): Entry | undefined {
  const e = s.data.get(key)
  if (!e) return undefined
  if (e.expiresAt !== null && s.now() > e.expiresAt) {
    s.data.delete(key)
    return undefined
  }
  return e
}

function want<T extends Value['type']>(s: Store, key: string, type: T): Extract<Value, { type: T }> | undefined {
  const e = lookup(s, key)
  if (!e) return undefined
  if (e.value.type !== type) throw new Fail(WRONGTYPE)
  return e.value as Extract<Value, { type: T }>
}

/** Keeps the TTL when a string key is overwritten by INCR or APPEND, as Redis does. */
function putString(s: Store, key: string, v: string): void {
  const prev = lookup(s, key)
  s.data.set(key, { value: { type: 'string', v }, expiresAt: prev?.expiresAt ?? null })
}

/** Redis deletes a list, hash or set when its last element goes. */
function dropIfEmpty(s: Store, key: string, size: number): void {
  if (size === 0) s.data.delete(key)
}

function globToRegExp(pattern: string): RegExp {
  let re = ''
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i]
    if (c === '*') re += '.*'
    else if (c === '?') re += '.'
    else if (c === '\\' && i + 1 < pattern.length) re += `\\${pattern[++i]}`
    else if (c === '[') {
      const end = pattern.indexOf(']', i + 1)
      if (end === -1) re += '\\['
      else {
        const body = pattern.slice(i + 1, end).replace(/\\/g, '\\\\')
        re += `[${body.startsWith('^') ? `^${body.slice(1)}` : body}]`
        i = end
      }
    } else re += c.replace(/[.+^${}()|\]\\/]/g, '\\$&')
  }
  return new RegExp(`^${re}$`, 's')
}

function incrBy(s: Store, key: string, by: number): Reply {
  const cur = want(s, key, 'string')
  const base = cur ? parseInt64(cur.v) : 0
  const next = base + by
  if (!Number.isSafeInteger(next)) throw new Fail('ERR increment or decrement would overflow')
  putString(s, key, String(next))
  return int(next)
}

function pop(s: Store, args: string[], fromLeft: boolean): Reply {
  const list = want(s, args[1], 'list')
  const count = args.length > 2 ? parseInt64(args[2]) : null
  if (count !== null && count < 0) throw new Fail('ERR value is out of range, must be positive')
  if (!list) return bulk(null)
  const take = count ?? 1
  const out = fromLeft ? list.v.splice(0, take) : list.v.splice(Math.max(0, list.v.length - take)).reverse()
  dropIfEmpty(s, args[1], list.v.length)
  return count === null ? bulk(out[0] ?? null) : array(out)
}

function setCommand(s: Store, args: string[]): Reply {
  const [, key, value] = args
  let nx = false
  let xx = false
  let keepTtl = false
  let expiresAt: number | null = null
  let expireGiven = false
  for (let i = 3; i < args.length; i++) {
    const opt = args[i].toUpperCase()
    if (opt === 'NX' && !xx) nx = true
    else if (opt === 'XX' && !nx) xx = true
    else if (opt === 'KEEPTTL' && !expireGiven) keepTtl = true
    else if (['EX', 'PX', 'EXAT', 'PXAT'].includes(opt) && !expireGiven && !keepTtl && i + 1 < args.length) {
      const n = parseInt64(args[++i])
      if (n <= 0) throw new Fail("ERR invalid expire time in 'set' command")
      const now = s.now()
      expiresAt = opt === 'EX' ? now + n * 1000 : opt === 'PX' ? now + n : opt === 'EXAT' ? n * 1000 : n
      expireGiven = true
    } else throw new Fail(SYNTAX)
  }
  const prev = lookup(s, key)
  if ((nx && prev) || (xx && !prev)) return bulk(null)
  s.data.set(key, { value: { type: 'string', v: value }, expiresAt: keepTtl ? (prev?.expiresAt ?? null) : expiresAt })
  return ok
}

function expire(s: Store, key: string, ms: number): Reply {
  const e = lookup(s, key)
  if (!e) return int(0)
  if (ms <= 0) s.data.delete(key)
  else e.expiresAt = s.now() + ms
  return int(1)
}

function ttl(s: Store, key: string, inMs: boolean): Reply {
  const e = lookup(s, key)
  if (!e) return int(-2)
  if (e.expiresAt === null) return int(-1)
  const left = e.expiresAt - s.now()
  return int(inMs ? left : Math.floor((left + 500) / 1000))
}

interface Command {
  /** Redis arity: positive is exact, negative is a minimum. Counts the command name. */
  arity: number
  /** Extra arity rules, such as MSET needing pairs. */
  check?: (args: string[]) => boolean
  fn: (s: Store, args: string[]) => Reply
}

const COMMANDS: Record<string, Command> = {
  ping: { arity: -1, check: (a) => a.length <= 2, fn: (_s, a) => (a.length === 2 ? bulk(a[1]) : { t: 'simple', v: 'PONG' }) },
  echo: { arity: 2, fn: (_s, a) => bulk(a[1]) },

  set: { arity: -3, fn: setCommand },
  get: { arity: 2, fn: (s, a) => bulk(want(s, a[1], 'string')?.v ?? null) },
  mget: {
    arity: -2,
    fn: (s, a) =>
      array(
        a.slice(1).map((k) => {
          const e = lookup(s, k)
          return e?.value.type === 'string' ? e.value.v : null
        }),
      ),
  },
  mset: {
    arity: -3,
    check: (a) => a.length % 2 === 1,
    fn: (s, a) => {
      for (let i = 1; i < a.length; i += 2) s.data.set(a[i], { value: { type: 'string', v: a[i + 1] }, expiresAt: null })
      return ok
    },
  },
  incr: { arity: 2, fn: (s, a) => incrBy(s, a[1], 1) },
  decr: { arity: 2, fn: (s, a) => incrBy(s, a[1], -1) },
  incrby: { arity: 3, fn: (s, a) => incrBy(s, a[1], parseInt64(a[2])) },
  decrby: { arity: 3, fn: (s, a) => incrBy(s, a[1], -parseInt64(a[2])) },
  append: {
    arity: 3,
    fn: (s, a) => {
      const next = (want(s, a[1], 'string')?.v ?? '') + a[2]
      putString(s, a[1], next)
      return int(next.length)
    },
  },
  strlen: { arity: 2, fn: (s, a) => int(want(s, a[1], 'string')?.v.length ?? 0) },

  del: {
    arity: -2,
    fn: (s, a) => int(a.slice(1).filter((k) => lookup(s, k) !== undefined && s.data.delete(k)).length),
  },
  exists: { arity: -2, fn: (s, a) => int(a.slice(1).filter((k) => lookup(s, k) !== undefined).length) },
  expire: { arity: 3, fn: (s, a) => expire(s, a[1], parseInt64(a[2]) * 1000) },
  pexpire: { arity: 3, fn: (s, a) => expire(s, a[1], parseInt64(a[2])) },
  ttl: { arity: 2, fn: (s, a) => ttl(s, a[1], false) },
  pttl: { arity: 2, fn: (s, a) => ttl(s, a[1], true) },
  persist: {
    arity: 2,
    fn: (s, a) => {
      const e = lookup(s, a[1])
      if (!e || e.expiresAt === null) return int(0)
      e.expiresAt = null
      return int(1)
    },
  },
  type: { arity: 2, fn: (s, a) => ({ t: 'simple', v: lookup(s, a[1])?.value.type ?? 'none' }) },
  keys: {
    arity: 2,
    fn: (s, a) => {
      const re = globToRegExp(a[1])
      return array([...s.data.keys()].filter((k) => lookup(s, k) !== undefined && re.test(k)))
    },
  },
  dbsize: { arity: 1, fn: (s) => int([...s.data.keys()].filter((k) => lookup(s, k) !== undefined).length) },
  flushall: {
    arity: -1,
    fn: (s, a) => {
      if (a.length > 2 || (a.length === 2 && !['ASYNC', 'SYNC'].includes(a[1].toUpperCase()))) throw new Fail(SYNTAX)
      s.data.clear()
      return ok
    },
  },

  lpush: {
    arity: -3,
    fn: (s, a) => {
      const list = want(s, a[1], 'list') ?? { type: 'list' as const, v: [] }
      for (const x of a.slice(2)) list.v.unshift(x)
      if (!s.data.has(a[1])) s.data.set(a[1], { value: list, expiresAt: null })
      return int(list.v.length)
    },
  },
  rpush: {
    arity: -3,
    fn: (s, a) => {
      const list = want(s, a[1], 'list') ?? { type: 'list' as const, v: [] }
      list.v.push(...a.slice(2))
      if (!s.data.has(a[1])) s.data.set(a[1], { value: list, expiresAt: null })
      return int(list.v.length)
    },
  },
  lpop: { arity: -2, check: (a) => a.length <= 3, fn: (s, a) => pop(s, a, true) },
  rpop: { arity: -2, check: (a) => a.length <= 3, fn: (s, a) => pop(s, a, false) },
  lrange: {
    arity: 4,
    fn: (s, a) => {
      let start = parseInt64(a[2])
      let stop = parseInt64(a[3])
      const list = want(s, a[1], 'list')
      if (!list) return array([])
      const n = list.v.length
      if (start < 0) start = Math.max(0, n + start)
      if (stop < 0) stop = n + stop
      return array(start > stop || start >= n ? [] : list.v.slice(start, Math.min(stop, n - 1) + 1))
    },
  },
  llen: { arity: 2, fn: (s, a) => int(want(s, a[1], 'list')?.v.length ?? 0) },

  hset: {
    arity: -4,
    check: (a) => a.length % 2 === 0,
    fn: (s, a) => {
      const hash = want(s, a[1], 'hash') ?? { type: 'hash' as const, v: new Map<string, string>() }
      let added = 0
      for (let i = 2; i < a.length; i += 2) {
        if (!hash.v.has(a[i])) added++
        hash.v.set(a[i], a[i + 1])
      }
      if (!s.data.has(a[1])) s.data.set(a[1], { value: hash, expiresAt: null })
      return int(added)
    },
  },
  hget: { arity: 3, fn: (s, a) => bulk(want(s, a[1], 'hash')?.v.get(a[2]) ?? null) },
  hdel: {
    arity: -3,
    fn: (s, a) => {
      const hash = want(s, a[1], 'hash')
      if (!hash) return int(0)
      const removed = a.slice(2).filter((f) => hash.v.delete(f)).length
      dropIfEmpty(s, a[1], hash.v.size)
      return int(removed)
    },
  },
  hgetall: { arity: 2, fn: (s, a) => array([...(want(s, a[1], 'hash')?.v ?? new Map<string, string>())].flat()) },
  hlen: { arity: 2, fn: (s, a) => int(want(s, a[1], 'hash')?.v.size ?? 0) },

  sadd: {
    arity: -3,
    fn: (s, a) => {
      const set = want(s, a[1], 'set') ?? { type: 'set' as const, v: new Set<string>() }
      const before = set.v.size
      for (const x of a.slice(2)) set.v.add(x)
      if (!s.data.has(a[1])) s.data.set(a[1], { value: set, expiresAt: null })
      return int(set.v.size - before)
    },
  },
  srem: {
    arity: -3,
    fn: (s, a) => {
      const set = want(s, a[1], 'set')
      if (!set) return int(0)
      const removed = a.slice(2).filter((x) => set.v.delete(x)).length
      dropIfEmpty(s, a[1], set.v.size)
      return int(removed)
    },
  },
  smembers: { arity: 2, fn: (s, a) => array([...(want(s, a[1], 'set')?.v ?? [])]) },
  sismember: { arity: 3, fn: (s, a) => int(want(s, a[1], 'set')?.v.has(a[2]) ? 1 : 0) },
  scard: { arity: 2, fn: (s, a) => int(want(s, a[1], 'set')?.v.size ?? 0) },
}

/** The command names the console suggests and documents. */
export const COMMAND_NAMES = Object.keys(COMMANDS).map((c) => c.toUpperCase())

function unknownCommand(args: string[]): string {
  let msg = `ERR unknown command '${args[0].slice(0, 128)}', with args beginning with: `
  for (const a of args.slice(1)) {
    if (msg.length > 256) break
    msg += `'${a.slice(0, 128)}' `
  }
  return msg
}

/** Runs one line and returns what redis-cli would print. An empty line prints nothing. */
export function run(store: Store, line: string): string {
  const args = tokenize(line)
  if (args === null) return 'Invalid argument(s)'
  if (args.length === 0) return ''
  const name = args[0].toLowerCase()
  const cmd = COMMANDS[name]
  if (!cmd) return `(error) ${unknownCommand(args)}`
  const arityOk = cmd.arity > 0 ? args.length === cmd.arity : args.length >= -cmd.arity
  if (!arityOk || (cmd.check && !cmd.check(args))) {
    return `(error) ERR wrong number of arguments for '${name}' command`
  }
  try {
    return format(cmd.fn(store, args))
  } catch (e) {
    if (e instanceof Fail) return `(error) ${e.message}`
    throw e
  }
}
