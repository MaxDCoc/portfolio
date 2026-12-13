import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Barcode, Scan } from '@phosphor-icons/react'
import { CHEPRECIO } from '../content/pieces'
import { useI18n } from '../lib/i18n'
import { percentDiff } from './logic/cheprecio'
import { PieceFrame } from './PieceFrame'
import './cheprecio.css'

const LABELS = CHEPRECIO.labels
const SCAN_MS = 1300
/** The scale runs from 30% under the mean to 30% over it. */
const SPAN = 30

const pesos = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 })
const digits = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })

type Phase = 'idle' | 'scanning' | 'done'

/**
 * ChePrecio's scan on an example shelf label: the fields the vision model returns get marked on the
 * label, then the price is placed against the market mean with the same percentage the API stores.
 */
export default function ChePrecio() {
  const { lang, pick } = useI18n()
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const timer = useRef<number | undefined>(undefined)
  const label = LABELS[index]
  const diff = percentDiff(label.priceCents, label.meanCents)
  const locale = lang === 'es' ? 'es-AR' : 'en-US'
  const pct = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 2, signDisplay: 'exceptZero' })
  const done = phase === 'done'

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const choose = (i: number) => {
    window.clearTimeout(timer.current)
    setIndex(i)
    setPhase('idle')
  }
  const scan = () => {
    window.clearTimeout(timer.current)
    setPhase('scanning')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    timer.current = window.setTimeout(() => setPhase('done'), reduce ? 0 : SCAN_MS)
  }

  const fields = [
    { key: 'product', name: CHEPRECIO.product, value: pick(label.product) },
    { key: 'brand', name: CHEPRECIO.brand, value: label.brand },
    { key: 'price', name: CHEPRECIO.price, value: pesos.format(label.priceCents / 100) },
    { key: 'confidence', name: CHEPRECIO.confidence, value: pct.format(label.confidence).replace(/^\+/, '') },
  ]
  const pos = (Math.max(-SPAN, Math.min(SPAN, diff)) + SPAN) / (2 * SPAN)

  return (
    <PieceFrame instruction={CHEPRECIO.instruction} onReset={() => choose(0)}>
      <div className="cp">
        <div className="cp__stage">
          <div className="cp__picks" role="group" aria-label={pick(CHEPRECIO.labelsLabel)}>
            {LABELS.map((l, i) => (
              <button key={l.id} type="button" className="cp__pick" aria-pressed={i === index} onClick={() => choose(i)}>
                {pick(l.product)}
              </button>
            ))}
          </div>

          <figure className="cp__tag" data-phase={phase}>
            <div className="cp__paper">
              <p className="cp__f cp__product" data-n="1">
                {pick(label.product)}
              </p>
              <p className="cp__f cp__brand" data-n="2">
                {label.brand}
              </p>
              <p className="cp__f cp__price" data-n="3">
                <span className="cp__cur">$</span>
                {digits.format(label.priceCents / 100)}
              </p>
              <Barcode className="cp__barcode" size={44} weight="regular" aria-hidden="true" />
            </div>
            <span className="cp__laser" aria-hidden="true" />
            <figcaption className="sr-only">{pick(CHEPRECIO.tag)}</figcaption>
          </figure>

          <button type="button" className="piece-btn cp__scan" data-kind="primary" onClick={scan} disabled={phase === 'scanning'}>
            <Scan size={18} weight="bold" aria-hidden="true" />
            {pick(phase === 'scanning' ? CHEPRECIO.scanning : done ? CHEPRECIO.rescan : CHEPRECIO.scan)}
          </button>
        </div>

        <div className="cp__read" data-phase={phase} aria-live="polite">
          <p className="cp__label">{pick(CHEPRECIO.reading)}</p>
          {!done && <p className="cp__waiting">{pick(phase === 'scanning' ? CHEPRECIO.scanning : CHEPRECIO.waiting)}</p>}
          <dl className="cp__fields">
            {fields.map((f, i) => (
              <div key={f.key} style={{ '--i': i } as CSSProperties}>
                <dt>
                  {f.key !== 'confidence' && <span className="cp__n">{i + 1}</span>}
                  {pick(f.name)}
                </dt>
                <dd>{done ? f.value : <span className="cp__skel" aria-hidden="true" />}</dd>
              </div>
            ))}
          </dl>

          <p className="cp__label">{pick(CHEPRECIO.market)}</p>
          <dl className="cp__fields cp__fields--two">
            <div style={{ '--i': 4 } as CSSProperties}>
              <dt>{pick(CHEPRECIO.mean)}</dt>
              <dd>{done ? pesos.format(label.meanCents / 100) : <span className="cp__skel" aria-hidden="true" />}</dd>
            </div>
            <div style={{ '--i': 5 } as CSSProperties}>
              <dt>{pick(CHEPRECIO.diff)}</dt>
              <dd>{done ? pct.format(diff / 100) : <span className="cp__skel" aria-hidden="true" />}</dd>
            </div>
          </dl>

          <div className="cp__scale" aria-hidden="true" data-v={done ? label.verdict : undefined}>
            <span className="cp__axis" />
            <span className="cp__mid" />
            <span className="cp__pin" style={{ '--p': done ? pos : 0.5 } as CSSProperties} />
            <span className="cp__ends">
              <span>{pct.format(-SPAN / 100)}</span>
              <span>{pick(CHEPRECIO.scaleMean)}</span>
              <span>{pct.format(SPAN / 100)}</span>
            </span>
          </div>

          <p className="cp__verdict" data-v={done ? label.verdict : undefined}>
            {done ? pick(CHEPRECIO.verdicts[label.verdict]) : <span className="cp__skel" aria-hidden="true" />}
          </p>

          <p className="cp__source">{pick(CHEPRECIO.source)}</p>
        </div>
      </div>
    </PieceFrame>
  )
}
