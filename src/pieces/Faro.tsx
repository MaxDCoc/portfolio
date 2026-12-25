import { useState } from 'react'
import { FARO } from '../content/pieces'
import { PROJECTS } from '../content/projects'
import { fill } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { initialHealth, observe, POLICY, type HealthState, type IncidentEvent } from './logic/faro'
import { PieceFrame } from './PieceFrame'
import './faro.css'

const CODE = PROJECTS.faro.links.find((l) => l.kind === 'code')?.href
const HISTORY = 20

interface Monitor {
  state: HealthState
  history: boolean[]
  checks: number
}
interface Logged {
  id: number
  monitor: number
  event: IncidentEvent
  check: number
}
interface World {
  monitors: Monitor[]
  events: Logged[]
  seq: number
}

/** One check on one monitor, through faro's own incident rule. */
function apply(world: World, m: number, ok: boolean): World {
  const mon = world.monitors[m]
  const { state, event } = observe(mon.state, ok)
  const checks = mon.checks + 1
  const monitors = world.monitors.map((x, i) =>
    i === m ? { state, history: [...x.history, ok].slice(-HISTORY), checks } : x,
  )
  const events = event ? [{ id: world.seq, monitor: m, event, check: checks }, ...world.events].slice(0, 6) : world.events
  return { monitors, events, seq: world.seq + 1 }
}

/**
 * The opening state tells the story before anyone touches it: API had an incident and recovered,
 * Web never failed, and Payments failed once, which is not enough to open one.
 */
function opening(): World {
  let w: World = {
    monitors: FARO.monitors.map(() => ({ state: initialHealth(), history: [], checks: 0 })),
    events: [],
    seq: 0,
  }
  const api = [true, true, true, true, true, true, false, false, false, true, true, true, true, true, true, true]
  const web = Array.from({ length: 16 }, () => true)
  const payments = [...Array.from({ length: 15 }, () => true), false]
  api.forEach((ok) => (w = apply(w, 0, ok)))
  web.forEach((ok) => (w = apply(w, 1, ok)))
  payments.forEach((ok) => (w = apply(w, 2, ok)))
  return w
}

export default function Faro() {
  const { t, pick } = useI18n()
  const [world, setWorld] = useState(opening)
  // The last check, not its sentence: the sentence follows the language of the page.
  const [last, setLast] = useState<{ m: number; event: 'opened' | 'resolved' | null; state: HealthState } | null>(null)

  const statusText = (s: HealthState) => pick(s.status === 'down' ? FARO.down : s.status === 'up' ? FARO.up : FARO.unknown)
  const streak = (s: HealthState) =>
    s.status === 'down'
      ? { label: pick(FARO.passStreak), n: s.successStreak, of: POLICY.recoveryThreshold }
      : { label: pick(FARO.failStreak), n: s.failStreak, of: POLICY.failureThreshold }

  const check = (m: number, ok: boolean) => {
    const next = apply(world, m, ok)
    const event = next.events[0] !== world.events[0] ? next.events[0].event : null
    setWorld(next)
    setLast({ m, event, state: next.monitors[m].state })
  }

  const said = () => {
    if (!last) return ''
    const name = pick(FARO.monitors[last.m])
    if (last.event) return `${name}: ${pick(last.event === 'opened' ? FARO.opened : FARO.resolved)}.`
    const k = streak(last.state)
    return `${name}: ${statusText(last.state)}. ${k.label} ${k.n} / ${k.of}.`
  }

  return (
    <PieceFrame
      instruction={FARO.instruction}
      simulation={CODE ? { href: CODE } : undefined}
      onReset={() => {
        setWorld(opening())
        setLast(null)
      }}
    >
      <div className="faro">
        <div className="faro__board">
          <div className="faro__head">
            <p className="faro__title">{pick(FARO.title)}</p>
            <p className="faro__example">{t.piece.example}</p>
          </div>
          <ul className="faro__monitors">
            {world.monitors.map((m, i) => {
              const name = pick(FARO.monitors[i])
              const k = streak(m.state)
              const failed = m.history.filter((ok) => !ok).length
              const pad = HISTORY - m.history.length
              return (
                <li key={name} className="faro__mon" data-status={m.state.status}>
                  <div className="faro__row">
                    <p className="faro__name">{name}</p>
                    <p className="faro__status">{statusText(m.state)}</p>
                  </div>
                  <div
                    className="faro__history"
                    role="img"
                    aria-label={`${pick(FARO.history)}: ${fill(pick(FARO.historyCount), { ok: m.history.length - failed, failed })}`}
                  >
                    {Array.from({ length: pad }, (_, n) => (
                      <span key={`pad-${n}`} data-empty />
                    ))}
                    {m.history.map((ok, n) => (
                      <span key={m.checks - m.history.length + n} data-ok={ok} />
                    ))}
                  </div>
                  <div className="faro__foot">
                    <p className="faro__streak">
                      {k.label}{' '}
                      <span className="faro__count" data-near={k.n > 0 || undefined}>
                        {k.n} / {k.of}
                      </span>
                    </p>
                    <div className="faro__actions">
                      <button type="button" className="piece-btn" data-kind="fail" onClick={() => check(i, false)}>
                        {pick(FARO.fail)}
                        <span className="sr-only"> ({name})</span>
                      </button>
                      <button type="button" className="piece-btn" onClick={() => check(i, true)}>
                        {pick(FARO.pass)}
                        <span className="sr-only"> ({name})</span>
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="faro__events">
          <p className="faro__events-title">{pick(FARO.events)}</p>
          {world.events.length === 0 ? (
            <p className="faro__none">{pick(FARO.noEvents)}</p>
          ) : (
            <ol>
              {world.events.map((e) => (
                <li key={e.id} data-event={e.event}>
                  <span className="faro__event">{pick(e.event === 'opened' ? FARO.opened : FARO.resolved)}</span>
                  <span className="faro__when">
                    {pick(FARO.monitors[e.monitor])}, {fill(pick(FARO.check), { n: e.check })}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
        <p className="sr-only" aria-live="polite">
          {said()}
        </p>
      </div>
    </PieceFrame>
  )
}
