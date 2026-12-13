import { useMemo, useState } from 'react'
import { Snowflake, WashingMachine, Wind, type Icon } from '@phosphor-icons/react'
import { CLIMAX } from '../content/pieces'
import { PROJECTS } from '../content/projects'
import { fill } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { daysUntil, INTERVAL_MONTHS, nextService, toContact, urgency, type ServiceType } from './logic/climax'
import { PieceFrame } from './PieceFrame'
import './climax.css'

const CODE = PROJECTS.climax.links.find((l) => l.kind === 'code')?.href
type ApplianceId = (typeof CLIMAX.appliances)[number]['id']
const ICONS: Record<ApplianceId, Icon> = { aire: Wind, heladera: Snowflake, lavarropas: WashingMachine }
const TYPES: ServiceType[] = ['installation', 'service', 'repair']

/** Today as a UTC calendar day, the way the rule in logic/climax.ts counts. */
function today(): Date {
  const n = new Date()
  return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()))
}
const iso = (d: Date) => d.toISOString().slice(0, 10)
const parse = (s: string) => {
  const d = new Date(`${s}T00:00:00Z`)
  return Number.isNaN(d.getTime()) ? null : d
}
/** A date this many months and days before `from` (negative days land after it). */
const before = (from: Date, months: number, days: number) =>
  new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() - months, from.getUTCDate() - days))

interface Row {
  id: string
  appliance: ApplianceId
  spec: string | null
  type: ServiceType
  last: Date
  next: Date
  mine: boolean
}

/**
 * Climax's two screens in one: registering a service computes the next visit with the app's rule,
 * and the "Servicios a contactar" list shows every visit due within 30 days.
 */
export default function Climax() {
  const { t, lang, pick } = useI18n()
  const now = useMemo(today, [])
  const [appliance, setAppliance] = useState<ApplianceId>('aire')
  const [type, setType] = useState<ServiceType>('installation')
  const [date, setDate] = useState(() => iso(now))

  const served = parse(date) ?? now
  const next = nextService(served, type)
  const left = daysUntil(next, now)
  const spec = CLIMAX.appliances.find((a) => a.id === appliance)!
  const fmt = new Intl.DateTimeFormat(lang === 'es' ? 'es-AR' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

  const rows: Row[] = [
    ...CLIMAX.examples.map((e) => {
      const last = before(now, e.months, e.days)
      return { id: e.id, appliance: e.appliance, spec: pick(e.spec), type: e.type, last, next: nextService(last, e.type), mine: false }
    }),
    { id: 'mine', appliance, spec: null, type, last: served, next, mine: true },
  ]
  const list = toContact(rows, now)
  const listed = list.some((r) => r.mine)

  const chip = (days: number) => {
    const kind = urgency(days)
    if (kind === 'overdue') return { kind, text: fill(pick(CLIMAX.overdue), { n: -days }) }
    return { kind, text: days === 0 ? pick(CLIMAX.today) : fill(pick(CLIMAX.inDays), { n: days }) }
  }

  const reset = () => {
    setAppliance('aire')
    setType('installation')
    setDate(iso(now))
  }

  return (
    <PieceFrame instruction={CLIMAX.instruction} simulation={CODE ? { href: CODE } : undefined} onReset={reset}>
      <div className="clx">
        <div className="clx__form">
          <p className="clx__title">{pick(CLIMAX.formTitle)}</p>

          <fieldset className="clx__field">
            <legend className="clx__label">{pick(CLIMAX.appliance)}</legend>
            <div className="clx__opts">
              {CLIMAX.appliances.map((a) => {
                const Glyph = ICONS[a.id]
                return (
                  <label key={a.id} className="clx__opt" data-on={a.id === appliance || undefined}>
                    <input
                      className="sr-only"
                      type="radio"
                      name="clx-appliance"
                      checked={a.id === appliance}
                      onChange={() => setAppliance(a.id)}
                    />
                    <Glyph size={18} weight="bold" aria-hidden="true" />
                    {pick(a.label)}
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="clx__schema">
            <p className="clx__label">{pick(CLIMAX.schema)}</p>
            <p className="clx__table">
              <span className="clx__table-name">equipos</span>
              {CLIMAX.shared.join(', ')}
            </p>
            <p className="clx__table" data-own key={spec.id}>
              <span className="clx__table-name">{spec.table}</span>
              {spec.columns.join(', ')}
            </p>
          </div>

          <fieldset className="clx__field">
            <legend className="clx__label">{pick(CLIMAX.serviceType)}</legend>
            <div className="clx__opts">
              {TYPES.map((s) => (
                <label key={s} className="clx__opt" data-on={s === type || undefined}>
                  <input className="sr-only" type="radio" name="clx-type" checked={s === type} onChange={() => setType(s)} />
                  {pick(CLIMAX.services[s])}
                  <span className="clx__plus">+{INTERVAL_MONTHS[s]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="clx__field clx__date">
            <span className="clx__label">{pick(CLIMAX.date)}</span>
            <input type="date" value={date} max={iso(now)} min="2015-01-01" onChange={(e) => setDate(e.target.value)} />
          </label>

          <div className="clx__result" aria-live="polite">
            <p className="clx__label">{pick(CLIMAX.next)}</p>
            <p className="clx__next">
              {fmt.format(next)}
              <span className="clx__months">{fill(pick(CLIMAX.plus), { n: INTERVAL_MONTHS[type] })}</span>
            </p>
            {!listed && <p className="clx__outside">{fill(pick(CLIMAX.outside), { n: left })}</p>}
          </div>
        </div>

        <div className="clx__board">
          <div className="clx__head">
            <p className="clx__title">{pick(CLIMAX.listTitle)}</p>
            <span className="clx__count" aria-hidden="true">
              {list.length}
            </span>
          </div>
          <p className="clx__window">{pick(CLIMAX.window)}</p>
          <ul className="clx__list">
            {list.map((r) => {
              const Glyph = ICONS[r.appliance]
              const c = chip(daysUntil(r.next, now))
              const label = pick(CLIMAX.appliances.find((a) => a.id === r.appliance)!.label)
              return (
                <li key={r.id} className="clx__row" data-mine={r.mine || undefined}>
                  <span className="clx__icon" aria-hidden="true">
                    <Glyph size={20} weight="bold" />
                  </span>
                  <div className="clx__row-text">
                    <p className="clx__row-title">
                      {r.spec ? `${label}, ${r.spec}` : label}
                      {r.mine && <span className="clx__mine">{pick(CLIMAX.yours)}</span>}
                    </p>
                    <p className="clx__row-sub">
                      {fill(pick(CLIMAX.last), { type: pick(CLIMAX.services[r.type]), date: fmt.format(r.last) })}
                    </p>
                    <p className="clx__row-sub">{fill(pick(CLIMAX.nextOn), { date: fmt.format(r.next) })}</p>
                  </div>
                  <span className="clx__chip" data-kind={c.kind}>
                    {c.text}
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="clx__example">{t.piece.example}</p>
        </div>
      </div>
    </PieceFrame>
  )
}
