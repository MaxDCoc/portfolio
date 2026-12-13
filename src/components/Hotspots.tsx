import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Plus, X } from '@phosphor-icons/react'
import type { L } from '../content/types'
import type { Spot } from '../content/pieces'
import { useI18n } from '../lib/i18n'
import { shot } from '../lib/assets'
import './hotspots.css'

interface Props {
  image: string
  alt: L
  spots: Spot[]
}

/**
 * A real screenshot with "+" points on its parts. Each point is a disclosure button: its card
 * follows it in the DOM, one card is open at a time, and Escape closes it and returns focus.
 */
export function Hotspots({ image, alt, spots }: Props) {
  const { t, pick } = useI18n()
  const [open, setOpen] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  const img = shot(image)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      buttons.current.get(open)?.focus()
      setOpen(null)
    }
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  if (!img) return null

  return (
    <div className="hotspots" ref={root}>
      <img
        className="hotspots__img"
        src={img.src}
        srcSet={img.srcSet}
        sizes="(min-width: 1480px) 1400px, 94vw"
        width={img.width}
        height={img.height}
        alt={pick(alt)}
        decoding="async"
      />
      {spots.map((s, i) => {
        const isOpen = open === s.id
        const pos = { '--x': s.x, '--y': s.y, '--i': i } as CSSProperties
        return (
          <div key={s.id} className="hotspots__spot" style={pos}>
            <button
              ref={(el) => {
                if (el) buttons.current.set(s.id, el)
                else buttons.current.delete(s.id)
              }}
              type="button"
              className="hotspots__dot"
              aria-expanded={isOpen}
              aria-controls={isOpen ? `spot-${s.id}` : undefined}
              onClick={() => setOpen(isOpen ? null : s.id)}
            >
              <Plus size={16} weight="bold" aria-hidden="true" />
              <span className="sr-only">{pick(s.title)}</span>
            </button>
            {isOpen && (
              <div
                id={`spot-${s.id}`}
                className="hotspots__card"
                data-x={s.x > 0.55 ? 'end' : 'start'}
                data-y={s.y > 0.55 ? 'above' : 'below'}
              >
                <p className="hotspots__title">{pick(s.title)}</p>
                <p className="hotspots__body">{pick(s.body)}</p>
                <button
                  type="button"
                  className="hotspots__close"
                  onClick={() => {
                    buttons.current.get(s.id)?.focus()
                    setOpen(null)
                  }}
                >
                  <X size={14} weight="bold" aria-hidden="true" />
                  <span className="sr-only">{t.piece.close}</span>
                </button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
