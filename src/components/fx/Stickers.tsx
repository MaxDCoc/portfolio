import { useLayoutEffect, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { Barbell, GameController, SoccerBall } from '@phosphor-icons/react'
import { clampToBoard } from '../../lib/fx'

/*
 * Sticker wall, taken from the LockIT! landing. It sits below the fold in About and carries
 * three icons, so About loads it as its own chunk. Its styles live in fx.css.
 */

const LAYOUT: { x: number; y: number; r: number; tone: string; dot?: boolean }[] = [
  { x: 3, y: 12, r: -7, tone: 'accent', dot: true },
  { x: 22, y: 52, r: 5, tone: 'ink', dot: true },
  { x: 40, y: 10, r: 3, tone: 'ink', dot: true },
  { x: 60, y: 58, r: -4, tone: 'paper' },
  { x: 74, y: 8, r: 8, tone: 'boca' },
  { x: 5, y: 60, r: 6, tone: 'ink' },
  { x: 33, y: 34, r: -10, tone: 'accent', dot: true },
  { x: 52, y: 30, r: 7, tone: 'paper' },
  { x: 36, y: 80, r: -4, tone: 'paper' },
  { x: 14, y: 30, r: -3, tone: 'paper' },
]
const ICONS = [
  { Icon: SoccerBall, x: 66, y: 24, r: 12 },
  { Icon: Barbell, x: 88, y: 70, r: -14 },
  { Icon: GameController, x: 90, y: 30, r: 9 },
]

export function StickerBoard({ items, hint }: { items: string[]; hint: string }) {
  const board = useRef<HTMLDivElement>(null)
  const z = useRef(10)

  // The layout is in percentages; on a narrow board a long sticker would hang off the edge, so
  // every sticker is pulled back inside once it is measured, and again when the board resizes.
  useLayoutEffect(() => {
    const b = board.current
    if (!b) return
    const fit = () => {
      const size = { w: b.clientWidth, h: b.clientHeight }
      b.querySelectorAll<HTMLElement>('.sticker').forEach((el) => {
        const p = clampToBoard({ x: el.offsetLeft, y: el.offsetTop }, { w: el.offsetWidth, h: el.offsetHeight }, size, -8)
        el.style.left = `${p.x}px`
        el.style.top = `${p.y}px`
      })
    }
    fit()
    // The dotted font may land after the first measure and widen some stickers.
    let alive = true
    document.fonts?.ready.then(() => alive && fit())
    const ro = new ResizeObserver(fit)
    ro.observe(b)
    return () => {
      alive = false
      ro.disconnect()
    }
  }, [items])

  const onDown = (e: ReactPointerEvent<HTMLElement>) => {
    const el = e.currentTarget
    const b = board.current
    if (!b || e.button !== 0) return
    e.preventDefault()
    el.setPointerCapture(e.pointerId)
    const br = b.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const offX = e.clientX - r.left
    const offY = e.clientY - r.top
    z.current += 1
    el.style.zIndex = String(z.current)
    el.dataset.drag = 'true'
    const move = (ev: PointerEvent) => {
      const p = clampToBoard(
        { x: ev.clientX - br.left - offX, y: ev.clientY - br.top - offY },
        { w: r.width, h: r.height },
        { w: br.width, h: br.height },
        14,
      )
      el.style.left = `${p.x}px`
      el.style.top = `${p.y}px`
    }
    const up = () => {
      delete el.dataset.drag
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
  }

  return (
    <div className="stickers">
      <p className="stickers__hint">{hint}</p>
      <div className="stickers__board" ref={board} aria-hidden="true">
        {items.map((text, i) => {
          const s = LAYOUT[i % LAYOUT.length]
          return (
            <span
              key={text}
              className="sticker"
              data-tone={s.tone}
              data-dot={s.dot || undefined}
              style={{ left: `${s.x}%`, top: `${s.y}%`, '--r': `${s.r}deg` } as CSSProperties}
              onPointerDown={onDown}
            >
              {text}
            </span>
          )
        })}
        {ICONS.map(({ Icon, x, y, r }, i) => (
          <span
            key={i}
            className="sticker sticker--icon"
            style={{ left: `${x}%`, top: `${y}%`, '--r': `${r}deg` } as CSSProperties}
            onPointerDown={onDown}
          >
            <Icon size={30} weight="bold" />
          </span>
        ))}
      </div>
    </div>
  )
}
