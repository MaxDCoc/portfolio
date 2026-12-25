import { useEffect, useRef, useState, type FormEvent } from 'react'
import { WifiHigh, WifiSlash } from '@phosphor-icons/react'
import { EIKE } from '../content/pieces'
import { PROJECTS } from '../content/projects'
import { fill } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { add, apply, callNext, nextFree, openDay, whoIsNext, type Day, type Op } from './logic/queue'
import { PieceFrame } from './PieceFrame'
import './eike.css'

const CODE = PROJECTS.eike.links.find((l) => l.kind === 'code')?.href
const TOTAL = 12
const FOR_THE_APP = 4
/** How long each change takes to reach the server. */
const SEND_MS = 450

const start = (): Day => openDay(TOTAL, FOR_THE_APP, EIKE.booked)

/**
 * Eike's two sides at once: the secretary's list, which works on what the server knew plus what was not
 * sent yet, and the public page, which only knows what did arrive. Without internet the first one goes on.
 */
export default function Eike() {
  const { pick } = useI18n()
  const [server, setServer] = useState(start)
  const [outbox, setOutbox] = useState<Op[]>([])
  const [online, setOnline] = useState(true)
  const [name, setName] = useState(EIKE.people[0])
  const written = useRef(0)
  const ids = useRef(0)

  // What the secretary sees: the server's day with her own changes on top.
  const day = outbox.reduce(apply, server)
  const gets = nextFree(day)
  const next = whoIsNext(day)
  const inside = day.turns.find((t) => t.number === day.current)
  const waiting = day.turns.filter((t) => t.number > day.current)
  const unsent = new Set(outbox.filter((op) => op.type === 'add').map((op) => op.number))

  // One change at a time, in order. If it had already arrived, its id keeps it from being applied again.
  useEffect(() => {
    if (!online || outbox.length === 0) return
    const id = window.setTimeout(() => {
      setServer((s) => apply(s, outbox[0]))
      setOutbox((rest) => rest.slice(1))
    }, SEND_MS)
    return () => window.clearTimeout(id)
  }, [online, outbox])

  const newId = () => `op-${++ids.current}`
  const write = (e: FormEvent) => {
    e.preventDefault()
    const op = add(day, name, newId())
    if (!op) return
    setOutbox((o) => [...o, op])
    written.current += 1
    setName(EIKE.people[written.current % EIKE.people.length])
  }
  const call = () => {
    const op = callNext(day, newId())
    if (op) setOutbox((o) => [...o, op])
  }
  const reset = () => {
    setServer(start())
    setOutbox([])
    setOnline(true)
    written.current = 0
    setName(EIKE.people[0])
  }

  const status = !online ? 'offline' : outbox.length > 0 ? 'sending' : 'saved'

  return (
    <PieceFrame instruction={EIKE.instruction} simulation={CODE ? { href: CODE } : undefined} onReset={reset}>
      <div className="ek">
        <section className="ek__desk" aria-label={pick(EIKE.desk)}>
          <div className="ek__head">
            <h3 className="ek__title">{pick(EIKE.desk)}</h3>
            <p className="ek__status" data-status={status} role="status">
              {pick(EIKE[status])}
              {status === 'offline' && outbox.length > 0 && `, ${fill(pick(EIKE.pending), { n: outbox.length })}`}
            </p>
          </div>

          <form className="ek__form" onSubmit={write}>
            <label className="ek__field">
              <span className="ek__label">{pick(EIKE.name)}</span>
              <span className="ek__input">
                <input type="text" value={name} maxLength={40} autoComplete="off" onChange={(e) => setName(e.target.value)} />
                <span className="ek__gets">
                  {gets ? pick(EIKE.gets) : pick(EIKE.full)}
                  {gets && <b>{gets}</b>}
                </span>
              </span>
            </label>
            <button type="submit" className="piece-btn ek__add" disabled={!gets || !name.trim()}>
              {pick(EIKE.add)}
            </button>
          </form>

          <p className="ek__label">{fill(pick(EIKE.waiting), { n: waiting.length })}</p>
          <ul className="ek__list">
            {waiting.map((t) => (
              <li key={t.number}>
                <b>{t.number}</b>
                <span>{t.name}</span>
                {t.from === 'app' && <span className="ek__note">{pick(EIKE.viaApp)}</span>}
                {unsent.has(t.number) && <span className="ek__note" data-unsent>{pick(EIKE.unsent)}</span>}
              </li>
            ))}
            {waiting.length === 0 && <li className="ek__empty">{pick(EIKE.nobody)}</li>}
          </ul>

          <div className="ek__bar">
            <p className="ek__inside">
              <span className="ek__label">{pick(EIKE.inside)}</span>
              <b>{inside?.number ?? '0'}</b>
            </p>
            <button type="button" className="ek__next" onClick={call} disabled={!next}>
              {pick(EIKE.next)}
            </button>
            <button type="button" className="piece-btn ek__net" aria-pressed={!online} onClick={() => setOnline((o) => !o)}>
              {online ? <WifiSlash size={18} weight="bold" aria-hidden="true" /> : <WifiHigh size={18} weight="bold" aria-hidden="true" />}
              {pick(online ? EIKE.cut : EIKE.restore)}
            </button>
          </div>
        </section>

        <section className="ek__page" aria-label={pick(EIKE.page)}>
          <h3 className="ek__title">{pick(EIKE.page)}</h3>
          <div className="ek__machine">
            <p className="ek__office">{pick(EIKE.office)}</p>
            <span className="ek__slot" aria-hidden="true" />
            <div className="ek__ticket" key={server.current}>
              <p className="ek__attends">{pick(EIKE.attends)}</p>
              <p>{pick(server.current ? EIKE.serving : EIKE.notYet)}</p>
              <p className="ek__number">{server.current || '-'}</p>
            </div>
          </div>
          <p className="ek__stale" data-on={server.current !== day.current || undefined}>
            {pick(EIKE.stale)}
          </p>
        </section>
      </div>
      <p className="ek__rule">{pick(EIKE.rule)}</p>
    </PieceFrame>
  )
}
