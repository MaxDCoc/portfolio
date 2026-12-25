import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react'
import { ArrowsClockwise } from '@phosphor-icons/react'
import type { Print } from '../content/awards'
import { shot } from '../lib/assets'
import { filmOf } from '../lib/films'
import { isTap } from '../lib/fx'
import { useI18n } from '../lib/i18n'
import { prefersReducedMotion } from '../lib/motion'
import { flick, restAt, toBack } from '../lib/pile'
import { gsap } from '../lib/smooth'
import { latest } from '../lib/seen'
import { Film } from './Film'
import './pile.css'

function shapeOf(print: Print): [number, number] {
  if (print.film) return filmOf(print.film)?.size ?? [4, 3]
  const img = print.shot ? shot(print.shot) : undefined
  return img ? [img.width, img.height] : [4, 3]
}

/**
 * The photos of an award, in a pile. Throw the top one to a side, tap it, or use the button: it
 * goes to the back and the next one is on top. The first time the pile is seen, the photos are
 * dealt one by one, so it is plain that there are several.
 */
export function PhotoPile({ prints, name }: { prints: Print[]; name: string }) {
  const { t, pick } = useI18n()
  const box = useRef<HTMLUListElement>(null)
  const els = useRef<(HTMLLIElement | null)[]>([])
  const [order, setOrder] = useState(() => prints.map((_, i) => i))
  const dealt = useRef(false)
  const busy = useRef(false)
  const top = order[0]

  // Every photo goes to the place its turn gives it.
  useLayoutEffect(() => {
    const still = prefersReducedMotion()
    order.forEach((photo, depth) => {
      const el = els.current[photo]
      if (!el) return
      const rest = restAt(depth, photo)
      if (still || !dealt.current) gsap.set(el, rest)
      else gsap.to(el, { ...rest, duration: 0.55, ease: 'power3.out', overwrite: true })
    })
    busy.current = false
  }, [order])

  useEffect(() => {
    const el = box.current
    if (!el) return
    if (prefersReducedMotion()) {
      dealt.current = true
      return
    }
    const cards = prints.map((_, i) => els.current[i]).reverse()
    gsap.set(cards, { opacity: 0 })
    const io = new IntersectionObserver(
      (entries) => {
        if (!latest(entries).isIntersecting) return
        io.disconnect()
        dealt.current = true
        gsap.to(cards, { opacity: 1, duration: 0.2, stagger: 0.12, overwrite: false })
        gsap.from(cards, { y: -90, rotation: '+=16', scale: 1.08, duration: 0.7, stagger: 0.12, ease: 'power3.out', overwrite: false })
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      gsap.killTweensOf(cards)
      gsap.set(cards, { opacity: 1 })
    }
  }, [prints])

  const turn = (side: -1 | 1) => {
    const el = els.current[top]
    const width = box.current?.clientWidth ?? 600
    if (busy.current || prints.length < 2) return
    if (!el || prefersReducedMotion()) {
      setOrder(toBack)
      return
    }
    busy.current = true
    gsap.to(el, {
      x: side * width * 0.62,
      rotation: side * 12,
      duration: 0.3,
      ease: 'power2.out',
      overwrite: true,
      onComplete: () => setOrder(toBack),
    })
  }

  const onDown = (e: ReactPointerEvent<HTMLLIElement>) => {
    const el = e.currentTarget
    if (e.button !== 0 || busy.current || !dealt.current || (e.target as Element).closest('button')) return
    const start = { x: e.clientX, y: e.clientY }
    const lean = restAt(0, top).rotation
    let last = { x: e.clientX, at: e.timeStamp }
    let speed = 0
    el.setPointerCapture(e.pointerId)
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - start.x
      if (!el.dataset.drag && isTap(start, { x: ev.clientX, y: ev.clientY })) return
      el.dataset.drag = 'true'
      const passed = ev.timeStamp - last.at
      if (passed > 0) speed = (ev.clientX - last.x) / passed
      last = { x: ev.clientX, at: ev.timeStamp }
      gsap.set(el, { x: dx, y: (ev.clientY - start.y) * 0.35, rotation: lean + dx * 0.025 })
    }
    const stop = (ev: PointerEvent) => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', stop)
      el.removeEventListener('pointercancel', stop)
      const dragged = Boolean(el.dataset.drag)
      delete el.dataset.drag
      if (ev.type === 'pointerup') {
        if (!dragged) return turn(1)
        // A hand that stopped before letting go is not throwing.
        const side = flick(ev.clientX - start.x, ev.timeStamp - last.at > 80 ? 0 : speed, box.current?.clientWidth ?? 600)
        if (side) return turn(side)
      }
      gsap.to(el, { ...restAt(0, top), duration: 0.5, ease: 'back.out(1.6)', overwrite: true })
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', stop)
    el.addEventListener('pointercancel', stop)
  }

  const slim = Math.min(...prints.map((p) => shapeOf(p)[0] / shapeOf(p)[1]))

  return (
    <figure className="pile" style={{ '--slim': slim } as CSSProperties}>
      <ul className="pile__box" ref={box}>
        {prints.map((print, i) => {
          const depth = order.indexOf(i)
          const film = print.film ? filmOf(print.film) : undefined
          const img = print.shot ? shot(print.shot) : undefined
          const [w, h] = shapeOf(print)
          return (
            <li
              key={print.film ?? print.shot}
              ref={(el) => {
                els.current[i] = el
              }}
              className="pile__print"
              style={{ '--ratio': w / h, zIndex: prints.length - depth } as CSSProperties}
              inert={depth > 0}
              onPointerDown={depth === 0 ? onDown : undefined}
            >
              {film && <Film src={film.src} still={film.still} size={film.size} label={pick(print.alt)} active={depth === 0} />}
              {img && (
                <img
                  src={img.src}
                  srcSet={img.srcSet}
                  sizes={w > h ? '(min-width: 900px) 42rem, 88vw' : '(min-width: 900px) 24rem, 66vw'}
                  width={w}
                  height={h}
                  alt={pick(print.alt)}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              )}
            </li>
          )
        })}
      </ul>
      <figcaption className="pile__caption">
        <button type="button" className="pile__next" onClick={() => turn(1)}>
          <ArrowsClockwise size={18} weight="bold" aria-hidden="true" />
          {t.record.nextPhoto}
          <span className="sr-only"> ({name})</span>
        </button>
        <span aria-live="polite">{pick(prints[top].note)}</span>
      </figcaption>
    </figure>
  )
}
