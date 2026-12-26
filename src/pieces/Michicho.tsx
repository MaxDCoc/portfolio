import { useRef, useState, type CSSProperties } from 'react'
import { Check } from '@phosphor-icons/react'
import { Dog, Doghouse } from '../components/art/Michicho'
import { MICHICHO } from '../content/pieces'
import { fill } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { balance, settle, type Transfer } from './logic/vetbill'
import { PieceFrame } from './PieceFrame'
import './michicho.css'

const EXPENSES = MICHICHO.expenses.map((e) => e.amount)
const AMOUNTS = [25_000, 75_000, 125_000]
/** What other people had already given her in the demo, confirmed by the vet. */
const start = (): Transfer[] => [
  { id: 1, amount: 60_000, state: 'confirmed' },
  { id: 2, amount: 85_000, state: 'confirmed' },
]

const pesos = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })
const money = (n: number) => pesos.format(n).replace(/\s/g, '')

/** Both sides of a transfer: who sends it, and the vet that says if it arrived. Only the vet moves the dog. */
export default function Michicho() {
  const { pick } = useI18n()
  const [transfers, setTransfers] = useState(start)
  const [amount, setAmount] = useState(AMOUNTS[1])
  const ids = useRef(2)
  const walker = useRef<HTMLDivElement>(null)

  const bill = balance(EXPENSES, transfers)
  const pending = transfers.filter((t) => t.state === 'pending')
  const answered = transfers.filter((t) => t.id > 2 && t.state !== 'pending')
  // Nobody is asked for more than what is still missing.
  const room = bill.left - bill.waiting
  const sends = Math.min(amount, room)

  const send = () => setTransfers((t) => [...t, { id: ++ids.current, amount: sends, state: 'pending' }])
  const answer = (id: number, arrived: boolean) => setTransfers((t) => settle(t, id, arrived))
  const reset = () => {
    setTransfers(start())
    setAmount(AMOUNTS[1])
    ids.current = 2
  }
  const walk = (on: boolean) => walker.current?.toggleAttribute('data-walking', on)

  return (
    <PieceFrame instruction={MICHICHO.instruction} onReset={reset}>
      <div className="mc" data-home={bill.covered || undefined}>
        <div className="mc__scene">
          <p className="mc__left" role="status">
            {bill.covered ? (
              <b className="mc__home">{pick(MICHICHO.home)}</b>
            ) : (
              <>
                <span>{pick(MICHICHO.left)}</span>
                <b>{money(bill.left)}</b>
              </>
            )}
          </p>
          <svg className="mc__hills" viewBox="0 0 800 200" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 200V96C120 46 270 40 420 74s260 40 380-6v132z" fill="#a9dcbb" />
            <path d="M0 200V142c170-44 330-42 480-22s210 14 320-8v88z" fill="#8fd3a8" />
          </svg>
          <span className="mc__path" />
          <Doghouse className="mc__house" />
          <div
            className="mc__walker"
            ref={walker}
            style={{ '--p': bill.percent / 100 } as CSSProperties}
            onTransitionStart={(e) => e.target === walker.current && walk(true)}
            onTransitionEnd={(e) => e.target === walker.current && walk(false)}
            onTransitionCancel={(e) => e.target === walker.current && walk(false)}
          >
            <Dog className="mc__dog" />
          </div>
          <p className="sr-only">{fill(pick(MICHICHO.progress), { n: bill.percent })}</p>
        </div>

        <section className="mc__card mc__bill" aria-label={pick(MICHICHO.bill)}>
          <h3 className="mc__title">{pick(MICHICHO.bill)}</h3>
          <ul className="mc__expenses">
            {MICHICHO.expenses.map((e) => (
              <li key={e.amount}>
                <span>{pick(e.label)}</span>
                <b>{money(e.amount)}</b>
                <span className="mc__stamp">{pick(MICHICHO.stamp)}</span>
              </li>
            ))}
          </ul>
          <dl className="mc__totals">
            <div>
              <dt>{pick(MICHICHO.owed)}</dt>
              <dd>{money(bill.owed)}</dd>
            </div>
            <div data-paid>
              <dt>{pick(MICHICHO.paid)}</dt>
              <dd>{money(bill.paid)}</dd>
            </div>
            <div data-left>
              <dt>{pick(MICHICHO.left)}</dt>
              <dd>{money(bill.left)}</dd>
            </div>
          </dl>
          <p className="mc__waiting" data-on={bill.waiting > 0 || undefined}>
            {fill(pick(MICHICHO.waiting), { x: money(bill.waiting) })}
          </p>
        </section>

        <div className="mc__sides">
          <section className="mc__card" aria-label={pick(MICHICHO.amount)}>
            <h3 className="mc__title">{pick(MICHICHO.amount)}</h3>
            <div className="mc__amounts">
              {AMOUNTS.map((n) => (
                <button key={n} type="button" className="mc__amount" aria-pressed={n === amount} onClick={() => setAmount(n)}>
                  {money(n)}
                </button>
              ))}
            </div>
            <button type="button" className="mc__send" onClick={send} disabled={room <= 0}>
              {bill.covered ? pick(MICHICHO.home) : room <= 0 ? pick(MICHICHO.enough) : fill(pick(MICHICHO.tell), { x: money(sends) })}
            </button>
          </section>

          <section className="mc__card mc__desk" aria-label={pick(MICHICHO.desk)}>
            <h3 className="mc__title">{pick(MICHICHO.desk)}</h3>
            <p className="mc__note">{pick(MICHICHO.check)}</p>
            <ul className="mc__inbox">
              {pending.map((t) => (
                <li key={t.id}>
                  <b>{money(t.amount)}</b>
                  <button type="button" className="mc__yes" onClick={() => answer(t.id, true)}>
                    <Check size={16} weight="bold" aria-hidden="true" />
                    {pick(MICHICHO.yes)}
                  </button>
                  <button type="button" className="mc__no" onClick={() => answer(t.id, false)}>
                    {pick(MICHICHO.no)}
                  </button>
                </li>
              ))}
              {pending.length === 0 && <li className="mc__note">{pick(MICHICHO.nothing)}</li>}
              {answered.slice(-2).map((t) => (
                <li key={t.id} className="mc__done">
                  <b>{money(t.amount)}</b>
                  <span data-state={t.state}>{pick(MICHICHO.states[t.state === 'confirmed' ? 'confirmed' : 'rejected'])}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </PieceFrame>
  )
}
