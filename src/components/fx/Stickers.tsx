import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { Barbell, GameController, SoccerBall } from '@phosphor-icons/react'
import { clampToBoard, isTap } from '../../lib/fx'
import { BOCA_GOLD, confetti, explode, launch, step, type Particle } from '../../lib/celebrate'
import { prefersReducedMotion } from '../../lib/motion'

/*
 * Sticker wall, taken from the LockIT! landing. Drag a sticker to move it; tap it (or press Enter)
 * to read the small story behind it. "Dale Boca" has no story: it fires rockets and confetti,
 * mostly blue. It sits below the fold in About and carries three icons, so About loads it as its
 * own chunk. Its styles live in fx.css.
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

export interface Sticker {
  text: string
  fact?: string
  boca?: boolean
}

interface Open {
  key: string
  text: string
  left: number
  top: number
  above: boolean
}

const CARD_W = 288

export function StickerBoard({
  items,
  iconFacts,
  hint,
  onBoca,
}: {
  items: Sticker[]
  iconFacts: string[]
  hint: string
  onBoca: () => void
}) {
  const board = useRef<HTMLDivElement>(null)
  const z = useRef(10)
  const [open, setOpen] = useState<Open | null>(null)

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

  // A story card closes with Escape or a press anywhere outside the stickers.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    const onPress = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.('.sticker, .stickers__fact')) setOpen(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPress)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPress)
    }
  }, [open])

  const show = (el: HTMLElement, key: string, text: string) => {
    const b = board.current
    if (!b) return
    if (open?.key === key) return setOpen(null)
    const w = Math.min(CARD_W, b.clientWidth - 16)
    const left = Math.max(8, Math.min(el.offsetLeft, b.clientWidth - w - 8))
    const below = el.offsetTop + el.offsetHeight + 10
    const above = below + 96 > b.clientHeight
    setOpen({ key, text, left, top: above ? el.offsetTop - 10 : below, above })
  }

  const activate = (el: HTMLElement, key: string, s: { fact?: string; boca?: boolean }) => {
    if (s.boca) {
      setOpen(null)
      onBoca()
      celebrate()
      return
    }
    if (s.fact) show(el, key, s.fact)
  }

  const onDown = (e: ReactPointerEvent<HTMLElement>) => {
    const el = e.currentTarget
    const b = board.current
    if (!b || e.button !== 0) return
    e.preventDefault()
    el.setPointerCapture(e.pointerId)
    const start = { x: e.clientX, y: e.clientY }
    const br = b.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const offX = e.clientX - r.left
    const offY = e.clientY - r.top
    z.current += 1
    el.style.zIndex = String(z.current)
    delete el.dataset.moved
    const { left, top } = el.style
    const move = (ev: PointerEvent) => {
      if (!el.dataset.drag && isTap(start, { x: ev.clientX, y: ev.clientY })) return
      if (!el.dataset.drag) setOpen(null)
      el.dataset.drag = 'true'
      el.dataset.moved = 'true'
      const p = clampToBoard(
        { x: ev.clientX - br.left - offX, y: ev.clientY - br.top - offY },
        { w: r.width, h: r.height },
        { w: br.width, h: br.height },
        14,
      )
      el.style.left = `${p.x}px`
      el.style.top = `${p.y}px`
    }
    const up = (ev: PointerEvent) => {
      delete el.dataset.drag
      // The browser took the finger to move the page: the sticker goes back to where it was.
      if (ev.type === 'pointercancel') Object.assign(el.style, { left, top })
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
  }

  // A click follows every press; after a drag it is not a tap, so it does nothing. Enter and
  // Space on a focused sticker arrive here too.
  const onClick = (el: HTMLElement, key: string, s: { fact?: string; boca?: boolean }) => {
    if (el.dataset.moved) {
      delete el.dataset.moved
      return
    }
    activate(el, key, s)
  }

  return (
    <div className="stickers">
      <p className="stickers__hint">{hint}</p>
      <div className="stickers__board" ref={board}>
        {items.map((s, i) => {
          const l = LAYOUT[i % LAYOUT.length]
          const key = `s${i}`
          return (
            <button
              type="button"
              key={s.text}
              className="sticker"
              data-tone={l.tone}
              data-dot={l.dot || undefined}
              aria-expanded={s.fact ? open?.key === key : undefined}
              style={{ left: `${l.x}%`, top: `${l.y}%`, '--r': `${l.r}deg` } as CSSProperties}
              onPointerDown={onDown}
              onClick={(e) => onClick(e.currentTarget, key, s)}
            >
              {s.text}
            </button>
          )
        })}
        {ICONS.map(({ Icon, x, y, r }, i) => {
          const key = `i${i}`
          const fact = iconFacts[i]
          return (
            <button
              type="button"
              key={key}
              className="sticker sticker--icon"
              aria-label={fact}
              aria-expanded={open?.key === key}
              style={{ left: `${x}%`, top: `${y}%`, '--r': `${r}deg` } as CSSProperties}
              onPointerDown={onDown}
              onClick={(e) => onClick(e.currentTarget, key, { fact })}
            >
              <Icon size={30} weight="bold" aria-hidden="true" />
            </button>
          )
        })}
        <p
          className="stickers__fact"
          role="status"
          hidden={!open}
          data-above={open?.above || undefined}
          style={open ? { left: open.left, top: open.top, maxWidth: CARD_W } : undefined}
        >
          {open?.text}
        </p>
      </div>
    </div>
  )
}

/*
 * Rockets and confetti over the whole page, on a canvas that removes itself when the last
 * particle is gone. With reduced motion there is no animation: the toast and the blue and gold
 * accent are the celebration.
 */
let running = false
function celebrate() {
  if (running || prefersReducedMotion()) return
  running = true
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const view = { w: window.innerWidth, h: window.innerHeight }
  const canvas = document.createElement('canvas')
  canvas.className = 'celebrate'
  canvas.setAttribute('aria-hidden', 'true')
  canvas.width = view.w * dpr
  canvas.height = view.h * dpr
  document.body.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    canvas.remove()
    running = false
    return
  }
  ctx.scale(dpr, dpr)

  let parts: Particle[] = [...launch(view, 5), ...confetti(view, 140)]
  // A second, smaller volley right after the first.
  const later = window.setTimeout(() => (parts = parts.concat(launch(view, 3))), 700)
  let last = performance.now()

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const next: Particle[] = []
    for (const p of parts) {
      const q = step(p, dt)
      // A rocket bursts once it stops climbing.
      if (q.kind === 'rocket' && (q.vy >= -30 || q.life <= 0)) next.push(...explode(q, 46))
      else if (q.life > 0 && q.y < view.h + 40) next.push(q)
    }
    parts = next

    ctx.clearRect(0, 0, view.w, view.h)
    for (const p of parts) {
      ctx.fillStyle = p.color
      if (p.kind === 'confetti') {
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.angle)
        ctx.globalAlpha = Math.min(1, p.life)
        // The flag: three bands of the same height, on a 4:3 cloth.
        const band = p.size / 4
        ctx.fillRect(-p.size / 2, -band * 1.5, p.size, band * 3)
        ctx.fillStyle = BOCA_GOLD
        ctx.fillRect(-p.size / 2, -band / 2, p.size, band)
        ctx.restore()
      } else {
        ctx.globalAlpha = p.kind === 'spark' ? Math.min(1, p.life * 1.4) : 1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
        if (p.kind === 'rocket') {
          // A short trail under the rocket.
          ctx.globalAlpha = 0.45
          ctx.fillRect(p.x - 1, p.y, 2, 18)
        }
      }
    }
    ctx.globalAlpha = 1

    if (parts.length) requestAnimationFrame(frame)
    else {
      window.clearTimeout(later)
      canvas.remove()
      running = false
    }
  }
  requestAnimationFrame(frame)
}
