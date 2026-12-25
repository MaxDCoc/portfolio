import { useState, type CSSProperties } from 'react'
import { Equals, ThumbsDown, ThumbsUp, type Icon } from '@phosphor-icons/react'
import { CHEPRECIO } from '../content/pieces'
import { fill } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { BOUNDS, costPerUse, levelOf, positionOf, type Level } from './logic/cheprecio'
import { PieceFrame } from './PieceFrame'
import './cheprecio.css'

const KINDS = CHEPRECIO.kinds
type Kind = (typeof KINDS)[number]
type Choice = { price: number; amount: number }

const START: Choice[][] = KINDS.map((k) => k.options.map(({ price, amount }) => ({ price, amount })))
const ICONS: Record<Level, Icon> = { good: ThumbsUp, fair: Equals, bad: ThumbsDown }
const pesos = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })
const whole = new Intl.NumberFormat('es-AR')

/** Years as they are; millilitres turn into litres, since the app compares by the litre. */
const uses = (kind: Kind, amount: number) => (kind.id === 'durable' ? amount : amount / 1000)
const part = (value: number, { min, max }: { min: number; max: number }) => `${((value - min) / (max - min)) * 100}%`

/**
 * ChePrecio's second question, "which one is worth it": the price divided by what it brings or by how
 * long it lasts, and where that falls between cheap and expensive for its kind.
 */
export default function ChePrecio() {
  const { lang, pick } = useI18n()
  const [index, setIndex] = useState(0)
  const [choices, setChoices] = useState(START)
  const kind = KINDS[index]
  const per = pick(kind.per)

  const amountOf = (n: number) => {
    if (kind.id !== 'durable') return `${whole.format(n)} ml`
    return new Intl.NumberFormat(lang === 'es' ? 'es-AR' : 'en', { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(n)
  }
  const percent = (n: number) => `${Math.round(n * 100)}%`

  const options = kind.options.map((o, i) => {
    const { price, amount } = choices[index][i]
    const cost = costPerUse(price, uses(kind, amount))
    const ratio = cost / kind.normal
    return { name: pick(o.name), price, amount, cost, level: levelOf(ratio), position: positionOf(ratio) }
  })
  const [a, b] = options
  const [best, other] = a.cost <= b.cost ? [a, b] : [b, a]
  const less = percent(1 - best.cost / other.cost)
  const line =
    less === '0%' ? CHEPRECIO.same : best.price > other.price ? CHEPRECIO.dearer : CHEPRECIO.cheaper

  const change = (option: number, part: Partial<Choice>) =>
    setChoices((all) => all.map((k, i) => (i === index ? k.map((c, j) => (j === option ? { ...c, ...part } : c)) : k)))
  const reset = () => {
    setIndex(0)
    setChoices(START)
  }

  return (
    <PieceFrame instruction={CHEPRECIO.instruction} onReset={reset}>
      <div className="cp">
        <div className="piece-pills" role="group" aria-label={pick(CHEPRECIO.kindsLabel)}>
          {KINDS.map((k, i) => (
            <button key={k.id} type="button" className="piece-pill" aria-pressed={i === index} onClick={() => setIndex(i)}>
              {pick(k.label)}
            </button>
          ))}
        </div>

        <div className="cp__options">
          {options.map((o, i) => {
            const Glyph = ICONS[o.level]
            return (
              <section key={o.name} className="cp__option" aria-label={o.name} data-level={o.level}>
                <h3 className="cp__name">
                  <span className="cp__key">{'AB'[i]}</span>
                  {o.name}
                </h3>
                <label className="cp__field">
                  <span className="cp__label">{pick(CHEPRECIO.costs)}</span>
                  <span className="cp__tag">{pesos.format(o.price)}</span>
                  <input
                    className="piece-range"
                    type="range"
                    {...kind.price}
                    value={o.price}
                    aria-valuetext={pesos.format(o.price)}
                    style={{ '--fill': part(o.price, kind.price) } as CSSProperties}
                    onChange={(e) => change(i, { price: Number(e.target.value) })}
                  />
                </label>
                <label className="cp__field">
                  <span className="cp__label">{pick(kind.amount)}</span>
                  <span className="cp__amount">{amountOf(o.amount)}</span>
                  <input
                    className="piece-range"
                    type="range"
                    {...kind.range}
                    value={o.amount}
                    aria-valuetext={amountOf(o.amount)}
                    style={{ '--fill': part(o.amount, kind.range) } as CSSProperties}
                    onChange={(e) => change(i, { amount: Number(e.target.value) })}
                  />
                </label>
                <p className="cp__result">
                  <span className="cp__cost">{pesos.format(o.cost)}</span> {per}
                </p>
                <p className="cp__verdict">
                  <Glyph size={18} weight="bold" aria-hidden="true" />
                  {pick(CHEPRECIO.levels[o.level])}
                </p>
              </section>
            )
          })}
        </div>

        <div className="cp__scale" style={{ '--cheap': BOUNDS[0], '--dear': BOUNDS[1] } as CSSProperties} aria-hidden="true">
          <div className="cp__track">
            {options.map((o, i) => (
              <span key={i} className="cp__pin" data-level={o.level} style={{ '--p': o.position } as CSSProperties}>
                <span>{'AB'[i]}</span>
              </span>
            ))}
          </div>
          <p className="cp__ends">
            <span>{pick(CHEPRECIO.cheap)}</span>
            <span>{fill(pick(CHEPRECIO.normal), { cost: pesos.format(kind.normal), per })}</span>
            <span>{pick(CHEPRECIO.expensive)}</span>
          </p>
        </div>

        <p className="cp__line" aria-live="polite">
          {fill(pick(line), { name: best.name, more: percent(best.price / other.price - 1), less, per })}
        </p>
        <p className="cp__source">{pick(CHEPRECIO.source)}</p>
      </div>
    </PieceFrame>
  )
}
