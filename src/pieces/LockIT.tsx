import { useState, type CSSProperties } from 'react'
import { CaretLeft, CaretRight, Package } from '@phosphor-icons/react'
import { LOCKIT } from '../content/pieces'
import { useI18n } from '../lib/i18n'
import { PieceFrame } from './PieceFrame'
import './lockit.css'

/**
 * Where the bar starts. On a wide screen each side has its own half, so the bar sits in the middle.
 * On a phone each side needs the whole width, so the bar starts near the right and the visit notice
 * (the problem) shows first; dragging it left reveals the locker.
 */
const startAt = () => (matchMedia('(max-width: 639px)').matches ? 84 : 52)

export default function LockIT() {
  const { pick } = useI18n()
  const [start] = useState(startAt)
  const [pos, setPos] = useState(start)
  const { before, after } = LOCKIT

  return (
    <PieceFrame instruction={LOCKIT.instruction} onReset={pos !== start ? () => setPos(start) : undefined}>
      <div className="lk" style={{ '--p': pos } as CSSProperties}>
        <div className="lk__pane lk__before">
          <div className="lk__copy">
            <p className="lk__tag">{pick(before.tag)}</p>
            <div className="lk__paper">
              <p className="lk__paper-title">{pick(before.title)}</p>
              {before.lines.map((line, i) => (
                <p key={i}>{pick(line)}</p>
              ))}
              <p className="lk__stamp">{pick(before.stamp)}</p>
            </div>
            <ul className="lk__list">
              {before.points.map((point, i) => (
                <li key={i}>{pick(point)}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lk__pane lk__after">
          <div className="lk__copy lk__copy--end">
            <p className="lk__tag">{pick(after.tag)}</p>
            <div className="lk__push">
              <span className="lk__push-icon" aria-hidden="true">
                <Package size={20} weight="bold" />
              </span>
              <div>
                <p className="lk__push-title">{pick(after.title)}</p>
                <p className="lk__push-body">{pick(after.body)}</p>
              </div>
            </div>
            <ul className="lk__list">
              {after.points.map((point, i) => (
                <li key={i}>{pick(point)}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lk__handle" aria-hidden="true">
          <span>
            <CaretLeft size={16} weight="bold" />
            <CaretRight size={16} weight="bold" />
          </span>
        </div>
        <input
          className="lk__range"
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={pick(LOCKIT.range)}
        />
      </div>
    </PieceFrame>
  )
}
