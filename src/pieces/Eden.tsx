import { useEffect, useRef, useState } from 'react'
import { WifiHigh, WifiSlash } from '@phosphor-icons/react'
import { Canoe, Island, Tent, TENT_X, type CanoeState } from '../components/art/Eden'
import { EDEN } from '../content/pieces'
import { fill } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { needs, peopleIn, register, room, suggest, type Family, type Stay, type Tent as Place } from './logic/shelter'
import { PieceFrame } from './PieceFrame'
import './eden.css'

const TENTS: Place[] = [4, 3, 6, 5, 4].map((places, i) => ({ id: i + 1, places }))
const family = (name: string, adults: number, children = 0, babies = 0, dogs = 0, cats = 0): Family => ({
  id: name,
  name,
  adults,
  children,
  babies,
  dogs,
  cats,
})
/** The families that come in from your phone, in order. All made up. */
const ARRIVALS = [
  family('Ojeda', 2, 1, 1, 0, 1),
  family('Gauna', 1, 2, 0, 1),
  family('Maidana', 2, 3),
  family('Romero', 1, 0, 1),
  family('Sotelo', 2, 2, 0, 1),
  family('Vallejos', 3),
]
const start = (): Stay[] => [{ family: family('Aquino', 2, 1), tent: 2 }]
/** How long each change takes to reach the server. */
const SEND_MS = 900

/**
 * Edén's rule, on your phone and on the server: with no signal the phone works on what it knew last. If
 * meanwhile another phone gives away the same tent, the server keeps the family and takes the tent back.
 */
export default function Eden() {
  const { pick } = useI18n()
  const [server, setServer] = useState(start)
  /** What this phone had received when the signal went. */
  const [seen, setSeen] = useState(start)
  const [outbox, setOutbox] = useState<Stay[]>([])
  const [online, setOnline] = useState(true)
  const [arrived, setArrived] = useState(0)
  const [lost, setLost] = useState<{ family: Family; tent: number } | null>(null)
  const [full, setFull] = useState(false)
  const rival = useRef(false)

  const camp = outbox.reduce((c, stay) => register(c, TENTS, stay), online ? server : seen)
  const places = room(camp, TENTS)
  const today = needs(camp)
  const coming = ARRIVALS[arrived]

  // One change at a time, as the server takes them.
  useEffect(() => {
    if (!online || outbox.length === 0) return
    const id = window.setTimeout(() => {
      const [stay] = outbox
      const next = register(server, TENTS, stay)
      if (stay.tent && !next.find((s) => s.family.id === stay.family.id)?.tent) setLost({ family: stay.family, tent: stay.tent })
      setServer(next)
      setOutbox((rest) => rest.slice(1))
    }, SEND_MS)
    return () => window.clearTimeout(id)
  }, [online, outbox, server])

  const arrive = () => {
    if (!coming) return
    const tent = suggest(camp, TENTS, peopleIn(coming))
    setOutbox((o) => [...o, { family: coming, tent }])
    setArrived((n) => n + 1)
    // While you have no signal, somebody else fills that same tent from another phone. Once per go.
    if (!online && tent && !rival.current) {
      rival.current = true
      setServer((s) => {
        const { free } = room(s, TENTS).find((t) => t.id === tent)!
        return register(s, TENTS, { family: family('Paredes', 2, free - 2), tent })
      })
    }
  }
  const toggle = () => {
    if (online) setSeen(server)
    setOnline((o) => !o)
  }
  const find = () => {
    if (!lost) return
    const tent = suggest(camp, TENTS, peopleIn(lost.family))
    if (!tent) return setFull(true)
    setOutbox((o) => [...o, { family: lost.family, tent }])
    setLost(null)
  }
  const reset = () => {
    setServer(start())
    setOutbox([])
    setOnline(true)
    setArrived(0)
    setLost(null)
    setFull(false)
    rival.current = false
  }

  const canoe: CanoeState = !online ? 'anchored' : outbox.length > 0 ? 'rowing' : 'moored'
  const tentName = (n: number) => fill(pick(EDEN.tent), { n })

  return (
    <PieceFrame instruction={EDEN.instruction} onReset={reset}>
      <div className="ed">
        <section className="ed__phone" aria-label={pick(EDEN.phone)}>
          <div className="ed__sky">
            <dl className="ed__count">
              <div>
                <dd>{today.people}</dd>
                <dt>{pick(EDEN.people)}</dt>
              </div>
              <div>
                <dd>{places.reduce((n, t) => n + t.free, 0)}</dd>
                <dt>{pick(EDEN.free)}</dt>
              </div>
            </dl>
            <Island className="ed__island">
              {places.map((t, i) => (
                <Tent key={t.id} x={TENT_X[i]} i={i} light={t.used / t.places} />
              ))}
            </Island>
            <div className="ed__canoe" data-state={canoe} role="status">
              <Canoe state={canoe} load={outbox.length} />
              <p>
                <b>{pick(EDEN.canoe[canoe])}</b>
                <span>{canoe === 'anchored' && outbox.length === 0 ? pick(EDEN.detail.free) : fill(pick(EDEN.detail[canoe]), { n: outbox.length })}</span>
              </p>
            </div>
          </div>
          <ul className="ed__tents">
            {places.map((t) => (
              <li key={t.id}>
                <span>{tentName(t.id)}</span>
                <span className="ed__seats" aria-hidden="true">
                  {Array.from({ length: t.places }, (_, i) => (
                    <i key={i} data-taken={i < t.used || undefined} />
                  ))}
                </span>
                <span className="sr-only">{fill(pick(EDEN.taken), { used: t.used, places: t.places })}</span>
              </li>
            ))}
          </ul>
          <div className="ed__actions">
            <button type="button" className="ed__arrive" onClick={arrive} disabled={!coming}>
              <b>{pick(coming ? EDEN.arrive : EDEN.nobody)}</b>
              {coming && <span>{fill(pick(EDEN.next), { name: coming.name, n: peopleIn(coming) })}</span>}
            </button>
            <button type="button" className="ed__cut" aria-pressed={!online} onClick={toggle}>
              {online ? <WifiSlash size={18} weight="bold" aria-hidden="true" /> : <WifiHigh size={18} weight="bold" aria-hidden="true" />}
              {pick(online ? EDEN.cut : EDEN.restore)}
            </button>
          </div>
        </section>

        <div className="ed__side">
          <section className="ed__card" aria-label={pick(EDEN.other)}>
            <h3 className="ed__title">{pick(EDEN.other)}</h3>
            <ul className="ed__families">
              {server.map((s) => (
                <li key={s.family.id}>
                  <b>{s.family.name}</b>
                  <span>{peopleIn(s.family)}</span>
                  <span className="ed__where" data-none={s.tent === null || undefined}>
                    {s.tent ? tentName(s.tent) : pick(EDEN.noTent)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section className="ed__card ed__day" aria-label={pick(EDEN.day)}>
            <h3 className="ed__title">{pick(EDEN.day)}</h3>
            <dl>
              {(['plates', 'drinking', 'washing', 'nappies', 'petFood'] as const).map((k) => (
                <div key={k}>
                  <dt>{pick(EDEN.needs[k])}</dt>
                  <dd>{pick({ en: String(today[k]), es: String(today[k]).replace('.', ',') })}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <div className="ed__notice" role="alert" data-on={lost !== null || undefined}>
          {lost && (
            <>
              <p>
                {fill(pick(EDEN.clash), { name: lost.family.name, tent: tentName(lost.tent) })}
                {full && ` ${pick(EDEN.none)}`}
              </p>
              {!full && (
                <button type="button" onClick={find}>
                  {pick(EDEN.find)}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </PieceFrame>
  )
}
