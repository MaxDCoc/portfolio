import { useId, useState } from 'react'
import { CROWDWISDOM } from '../content/pieces'
import { useI18n } from '../lib/i18n'
import { PieceFrame } from './PieceFrame'
import './crowdwisdom.css'

type Lag = (typeof CROWDWISDOM.lags)[number]['id']

/** The axis runs to 0.20 so the same-day value sits clearly inside it. */
const MAX = 0.2
const TICKS = [0, 0.05, 0.1, 0.15, 0.2]
const W = 400
const PAD = 8
const x = (v: number) => PAD + (v / MAX) * (W - PAD * 2)

/**
 * The two correlations from the case study, nothing in between: the bar shows the chosen lag and a
 * dashed outline keeps the other one in view, so the drop reads at a glance.
 */
export default function CrowdWisdom() {
  const { lang, pick } = useI18n()
  const group = useId()
  const [lag, setLag] = useState<Lag>('same')
  const fmt = (n: number) => (lang === 'es' ? n.toFixed(2).replace('.', ',') : n.toFixed(2))
  const current = CROWDWISDOM.lags.find((l) => l.id === lag) ?? CROWDWISDOM.lags[0]

  return (
    <PieceFrame instruction={CROWDWISDOM.instruction}>
      <div className="cw">
        <div className="cw__chart">
          <p className="cw__q">{pick(CROWDWISDOM.question)}</p>

          <fieldset className="cw__toggle">
            <legend className="sr-only">{pick(CROWDWISDOM.lagLegend)}</legend>
            {CROWDWISDOM.lags.map((l) => (
              <label key={l.id} data-on={lag === l.id || undefined}>
                <input
                  type="radio"
                  className="sr-only"
                  name={group}
                  value={l.id}
                  checked={lag === l.id}
                  onChange={() => setLag(l.id)}
                />
                {pick(l.label)}
              </label>
            ))}
          </fieldset>

          <p className="cw__value" aria-live="polite">
            <span className="sr-only">{pick(current.label)}: </span>
            <span className="dot">{fmt(current.value)}</span>
          </p>

          <svg className="cw__svg" viewBox={`0 0 ${W} 92`} aria-hidden="true">
            {CROWDWISDOM.lags.map((l) => (
              <rect key={l.id} className="cw__ghost" x={PAD} y={14} width={x(l.value) - PAD} height={34} rx={6} />
            ))}
            <rect
              className="cw__bar"
              x={PAD}
              y={14}
              width={W - PAD * 2}
              height={34}
              rx={6}
              style={{ transform: `scaleX(${current.value / MAX})` }}
            />
            <line className="cw__axis" x1={PAD} x2={W - PAD} y1={58} y2={58} />
            {TICKS.map((t) => (
              <g key={t}>
                <line className="cw__axis" x1={x(t)} x2={x(t)} y1={58} y2={64} />
                <text className="cw__tick" x={x(t)} y={82} textAnchor={t === 0 ? 'start' : t === MAX ? 'end' : 'middle'}>
                  {fmt(t)}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="cw__card">
          <p className="cw__card-title">{pick(CROWDWISDOM.discarded)}</p>
          <dl className="cw__nums">
            <div data-kind="struck">
              <dt>{pick(CROWDWISDOM.backtest)}</dt>
              <dd>
                <del>{pick(CROWDWISDOM.portfolio)}</del>
              </dd>
            </div>
            <div>
              <dt>{pick(CROWDWISDOM.index)}</dt>
              <dd>{pick(CROWDWISDOM.indexValue)}</dd>
            </div>
            <div>
              <dt>{pick(CROWDWISDOM.beta)}</dt>
              <dd>{pick(CROWDWISDOM.betaValue)}</dd>
            </div>
          </dl>
          <p className="cw__verdict">{pick(CROWDWISDOM.verdict)}</p>
        </div>
      </div>
    </PieceFrame>
  )
}
