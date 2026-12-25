import { useMemo, useState, type CSSProperties } from 'react'
import { CUENTAS_CLARAS } from '../content/pieces'
import { PROJECTS } from '../content/projects'
import { fill } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { DEMO_DEBTS, minimums, onlyMinimums, plan, type Method } from './logic/debts'
import { PieceFrame } from './PieceFrame'
import './cuentas-claras.css'

const CODE = PROJECTS['cuentas-claras'].links.find((l) => l.kind === 'code')?.href
const START = 120_000
const RANGE = { min: minimums(DEMO_DEBTS), max: 420_000, step: 2_500 }
const TOTAL = DEMO_DEBTS.reduce((sum, d) => sum + d.balance, 0)
const METHODS: Method[] = ['avalanche', 'snowball']
const LEAST = onlyMinimums(DEMO_DEBTS)
const byId = new Map(DEMO_DEBTS.map((d) => [d.id, d]))
/** A colour of its own for each debt, the same in the columns and in the list. */
const TONE = new Map(DEMO_DEBTS.map((d, i) => [d.id, i]))

const pesos = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })

/** The plan of Cuentas claras with its own demo debts: how much a month, which one goes first, and what it costs. */
export default function CuentasClaras() {
  const { pick } = useI18n()
  const [monthly, setMonthly] = useState(START)
  const [method, setMethod] = useState<Method>('avalanche')
  const plans = useMemo(
    () => ({ avalanche: plan(DEMO_DEBTS, monthly, 'avalanche'), snowball: plan(DEMO_DEBTS, monthly, 'snowball') }),
    [monthly],
  )
  const now = plans[method]
  const gap = Math.round(plans[method === 'avalanche' ? 'snowball' : 'avalanche'].interest - now.interest)
  const versus = gap > 0 ? CUENTAS_CLARAS.dearer : gap < 0 ? CUENTAS_CLARAS.cheaper : CUENTAS_CLARAS.same

  const reset = () => {
    setMonthly(START)
    setMethod('avalanche')
  }

  return (
    <PieceFrame instruction={CUENTAS_CLARAS.instruction} simulation={CODE ? { href: CODE } : undefined} onReset={reset}>
      <div className="cc">
        <div className="cc__controls">
          <label className="cc__monthly">
            <span className="cc__label">{pick(CUENTAS_CLARAS.monthly)}</span>
            <span className="cc__amount">{pesos.format(monthly)}</span>
            <input
              className="piece-range"
              type="range"
              {...RANGE}
              value={monthly}
              aria-valuetext={pesos.format(monthly)}
              style={{ '--fill': `${((monthly - RANGE.min) / (RANGE.max - RANGE.min)) * 100}%` } as CSSProperties}
              onChange={(e) => setMonthly(Number(e.target.value))}
            />
          </label>
          <div className="cc__method" role="group" aria-label={pick(CUENTAS_CLARAS.method)}>
            <span className="cc__label">{pick(CUENTAS_CLARAS.method)}</span>
            <div className="piece-pills">
              {METHODS.map((m) => (
                <button key={m} type="button" className="piece-pill" aria-pressed={m === method} onClick={() => setMethod(m)}>
                  {pick(CUENTAS_CLARAS.methods[m])}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="cc__answer" aria-live="polite">
          <p className="cc__months">
            <b>{fill(pick(CUENTAS_CLARAS.months), { n: now.months })}</b> {pick(CUENTAS_CLARAS.done)}
          </p>
          <p className="cc__interest">{fill(pick(CUENTAS_CLARAS.interest), { x: pesos.format(now.interest) })}</p>
          <p className="cc__versus">{fill(pick(versus), { x: pesos.format(Math.abs(gap)) })}</p>
        </div>

        <figure className="cc__chart">
          <figcaption className="cc__label">{pick(CUENTAS_CLARAS.chart)}</figcaption>
          <div className="cc__bars" aria-hidden="true">
            {now.balances.map((month, i) => (
              <div key={i} className="cc__bar">
                <div className="cc__stack">
                  {month.map((owed, j) => (
                    <span key={now.order[j]} data-tone={TONE.get(now.order[j])} style={{ '--h': owed / TOTAL } as CSSProperties} />
                  ))}
                </div>
                <span className="cc__tick" data-every={now.months > 7 && i % 3 !== 0 ? '' : undefined}>
                  {i === 0 ? pick(CUENTAS_CLARAS.today) : i}
                </span>
              </div>
            ))}
          </div>
        </figure>

        <div className="cc__order">
          <h3 className="cc__label">{pick(CUENTAS_CLARAS.order)}</h3>
          <ol>
            {now.order.map((id, i) => {
              const debt = byId.get(id)!
              return (
                <li key={id}>
                  <span className="cc__swatch" data-tone={TONE.get(id)} aria-hidden="true" />
                  <span className="cc__debt">
                    <b>{pick(CUENTAS_CLARAS.debts[id])}</b>
                    <span>
                      {pesos.format(debt.balance)}, {debt.rate ? fill(pick(CUENTAS_CLARAS.rate), { n: debt.rate }) : pick(CUENTAS_CLARAS.noRate)}
                    </span>
                  </span>
                  <span className="cc__closes">{fill(pick(CUENTAS_CLARAS.closes), { n: now.closes[i] })}</span>
                </li>
              )
            })}
          </ol>
        </div>

        <p className="cc__least">
          {fill(pick(CUENTAS_CLARAS.minimums), { n: LEAST.months, x: pesos.format(LEAST.interest) })} {pick(CUENTAS_CLARAS.notice)}
        </p>
      </div>
    </PieceFrame>
  )
}
