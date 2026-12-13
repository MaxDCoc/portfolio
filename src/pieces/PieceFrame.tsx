import type { ReactNode } from 'react'
import { ArrowCounterClockwise, ArrowUpRight, HandTap } from '@phosphor-icons/react'
import type { L } from '../content/types'
import { useI18n } from '../lib/i18n'

interface Props {
  /** One line that says what to do with the piece. */
  instruction: L
  /** For pieces that replay real logic in the browser: a note and a link to that code. */
  simulation?: { href: string }
  /** Shown when the piece has state to reset. */
  onReset?: () => void
  className?: string
  children: ReactNode
}

/** The shared frame of every piece: what to do, how to start over, and where the logic lives. */
export function PieceFrame({ instruction, simulation, onReset, className, children }: Props) {
  const { t, pick } = useI18n()
  return (
    <section className={className ? `piece ${className}` : 'piece'} data-piece aria-label={t.piece.label}>
      <div className="piece__bar">
        <p className="piece__how">
          <HandTap size={20} weight="bold" aria-hidden="true" />
          {pick(instruction)}
        </p>
        {onReset && (
          <button type="button" className="piece__reset" onClick={onReset}>
            <ArrowCounterClockwise size={16} weight="bold" aria-hidden="true" />
            {t.piece.reset}
          </button>
        )}
      </div>
      <div className="piece__stage">{children}</div>
      {simulation && (
        <p className="piece__note">
          {t.piece.simulation}{' '}
          <a className="link-arrow" href={simulation.href} target="_blank" rel="noopener noreferrer">
            {t.piece.source}
            <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
            <span className="sr-only"> ({t.a11y.external})</span>
          </a>
        </p>
      )}
    </section>
  )
}
