import { useEffect, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import { ArrowUp, PaperPlaneTilt } from '@phosphor-icons/react'
import { useI18n } from '../../lib/i18n'
import { Link } from '../../lib/router'
import { gsap, ScrollTrigger, scrollToY, scrollVelocity } from '../../lib/smooth'
import { isCoarsePointer, prefersReducedMotion } from '../../lib/motion'
import { countAt, litCount, proximityWeight, scramble, wrapOffset } from '../../lib/fx'
import './fx.css'

/*
 * The page's motion details, each one borrowed from a site Max pointed at and remade in this
 * site's own tokens. Every effect stands still under prefers-reduced-motion, and the text it
 * carries is always in the DOM in its final form.
 */

// ─── Letters that breathe near the pointer (kinetic type from the award galleries) ────────────

/** Splits a word into spans the proximity hook can weigh. Screen readers get the word whole. */
export function Letters({ word }: { word: string }) {
  return (
    <>
      {word.split('').map((ch, i) => (
        <span key={i} data-ch="">
          {ch}
        </span>
      ))}
    </>
  )
}

/** Letters inside `ref` lose weight and widen as the pointer gets close, then settle back. */
export function useProximityType(ref: RefObject<HTMLElement | null>, zoneSelector = 'header') {
  useEffect(() => {
    const root = ref.current
    if (!root || isCoarsePointer() || prefersReducedMotion()) return
    const letters = Array.from(root.querySelectorAll<HTMLElement>('[data-ch]'))
    const zone = (root.closest(zoneSelector) as HTMLElement | null) ?? root
    let raf = 0
    let px = 0
    let py = 0
    let active = false
    const paint = () => {
      raf = 0
      const rects = letters.map((l) => l.getBoundingClientRect())
      letters.forEach((l, i) => {
        const r = rects[i]
        const d = active ? Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py) : Infinity
        const k = proximityWeight(d, 230, 0, 1000) / 1000
        l.style.fontVariationSettings = `'wght' ${Math.round(800 - 470 * k)}, 'wdth' ${Math.round(78 + 22 * k)}`
      })
    }
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const move = (e: PointerEvent) => {
      px = e.clientX
      py = e.clientY
      active = true
      queue()
    }
    const leave = () => {
      active = false
      queue()
    }
    zone.addEventListener('pointermove', move, { passive: true })
    zone.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      zone.removeEventListener('pointermove', move)
      zone.removeEventListener('pointerleave', leave)
      letters.forEach((l) => (l.style.fontVariationSettings = ''))
    }
  }, [ref, zoneSelector])
}

// ─── Spinning seal (the LockIT! landing badge and the CSSDA "site of the day" seal) ───────────

export function SpinBadge({ label, text }: { label: string; text: string }) {
  const ring = useRef<SVGSVGElement>(null)
  // Long sentences get a smaller size so they still fit once around the circle.
  const size = Math.min(11, 289 / (text.length * 0.62))

  useEffect(() => {
    const el = ring.current
    if (!el || prefersReducedMotion()) return
    let angle = 0
    let boost = 0
    let visible = true
    const tick = (_time: number, dt: number) => {
      if (!visible) return
      boost += (Math.min(80, Math.abs(scrollVelocity())) - boost) * 0.08
      angle = (angle + (0.016 + boost * 0.006) * Math.min(dt, 50)) % 360
      el.style.transform = `rotate(${angle.toFixed(2)}deg)`
    }
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(el)
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      io.disconnect()
    }
  }, [])

  return (
    <Link className="spin" to="/" hash="contact">
      {/* The ring text is decoration; the link is named by this label alone. */}
      <span className="sr-only">{label}</span>
      <svg ref={ring} className="spin__ring" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
        <defs>
          <path id="spin-path" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
        </defs>
        <text style={{ fontSize: `${size.toFixed(2)}px` }}>
          <textPath href="#spin-path" textLength="286" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="spin__core">
        <PaperPlaneTilt size={24} weight="bold" aria-hidden="true" />
      </span>
    </Link>
  )
}

// ─── Marquee that answers the scroll (LockIT! landing), on a tilted band (IGIN) ───────────────

export function Marquee({ words }: { words: string[] }) {
  const wrap = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = track.current
    const box = wrap.current
    if (!el || !box || prefersReducedMotion()) return
    let x = 0
    let boost = 0
    let dir = 1
    let visible = false
    const tick = (_time: number, dt: number) => {
      if (!visible) return
      const v = scrollVelocity()
      if (v < -1.5) dir = -1
      else if (v > 1.5) dir = 1
      boost += (Math.min(90, Math.abs(v)) - boost) * 0.08
      x = wrapOffset(x - dir * (0.06 + boost * 0.018) * Math.min(dt, 50), el.scrollWidth / 2)
      const skew = Math.max(-9, Math.min(9, boost * 0.22 * dir))
      el.style.transform = `translate3d(${x.toFixed(1)}px,0,0) skewX(${(-skew).toFixed(2)}deg)`
    }
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(box)
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      io.disconnect()
    }
  }, [])

  const run = (copy: number) =>
    words.map((w, i) => (
      <span key={`${copy}-${i}`} className="mq__item" data-ghost={i % 2 === 1 || undefined}>
        {w}
        <i className="mq__star" />
      </span>
    ))

  return (
    <div className="mq" ref={wrap} aria-hidden="true" inert>
      <div className="mq__band">
        <div className="mq__track" ref={track}>
          {run(0)}
          {run(1)}
        </div>
      </div>
    </div>
  )
}

// ─── Manifesto: words light up as you read (Apocalypse Coffee), rising out of a fade (Blunt) ──

type Part = { text: string; mark?: 'hl' | 'strike' | 'line' }

export function Manifesto({ parts }: { parts: Part[] }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const body = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const inner = body.current
    if (!el || !inner) return
    const words = Array.from(el.querySelectorAll<HTMLElement>('.mf__w'))
    const marks = Array.from(el.querySelectorAll<HTMLElement>('[data-mark]'))
    const light = (n: number) => {
      words.forEach((w, i) => w.toggleAttribute('data-lit', i < n))
      marks.forEach((m) => m.toggleAttribute('data-on', n > Number(m.dataset.end)))
    }
    if (prefersReducedMotion()) {
      light(words.length)
      return
    }
    light(0)
    let last = -1
    const lit = ScrollTrigger.create({
      trigger: el,
      start: 'top 78%',
      end: 'bottom 52%',
      onUpdate: (self) => {
        const n = litCount(self.progress, words.length)
        if (n === last) return
        last = n
        light(n)
      },
    })
    const rise = gsap.fromTo(
      inner,
      { yPercent: 14 },
      { yPercent: -14, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
    )
    return () => {
      lit.kill()
      rise.scrollTrigger?.kill()
      rise.kill()
    }
  }, [parts])

  let index = 0
  const renderWords = (text: string) =>
    text.split(/(\s+)/).map((piece, k) => {
      if (!piece) return null
      if (/^\s+$/.test(piece)) return piece
      const i = index++
      return (
        <span key={`${i}-${k}`} className="mf__w">
          {piece}
        </span>
      )
    })

  return (
    <div className="mf">
      <div className="mf__fade">
        <div className="wrap mf__inner" ref={body}>
          <p className="mf__text" ref={ref}>
            {parts.map((p, i) => {
              const words = renderWords(p.text)
              if (!p.mark) return <span key={i}>{words}</span>
              return (
                <span key={i} className="mf__mark" data-mark={p.mark} data-end={index - 1}>
                  {words}
                </span>
              )
            })}
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── A figure that counts up the first time it is seen (Web Design Awards stats row) ──────────

export function CountUp({ value, plus = false }: { value: number; plus?: boolean }) {
  const { lang } = useI18n()
  const ref = useRef<HTMLSpanElement>(null)
  const fmt = (n: number) => new Intl.NumberFormat(lang === 'es' ? 'es-AR' : 'en-US').format(n) + (plus ? '+' : '')

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || !('IntersectionObserver' in window)) return
    const state = { p: 0 }
    let tween: gsap.core.Tween | null = null
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        tween = gsap.to(state, {
          p: 1,
          duration: 1.6,
          ease: 'none',
          onUpdate: () => (el.textContent = fmt(countAt(value, state.p))),
        })
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      tween?.kill()
      el.textContent = fmt(value)
    }
    // fmt only depends on lang and plus, both listed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, lang, plus])

  // The effect writes into this span directly, so a new language mounts a fresh one for React.
  return (
    <span ref={ref} key={`${lang}-${value}`}>
      {fmt(value)}
    </span>
  )
}

// ─── Tilt toward the pointer (Expo App Awards medal) ──────────────────────────────────────────

/** Pointer handlers that lean an element toward the pointer through the CSS `rotate` property. */
export function useTilt(max = 7) {
  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    const mag = Math.hypot(px, py) * 2 * max
    e.currentTarget.style.setProperty('rotate', `${(-py).toFixed(3)} ${px.toFixed(3)} 0 ${mag.toFixed(2)}deg`)
    e.currentTarget.style.setProperty('--gx', `${((px + 0.5) * 100).toFixed(1)}%`)
    e.currentTarget.style.setProperty('--gy', `${((py + 0.5) * 100).toFixed(1)}%`)
  }
  const onPointerLeave = (e: ReactPointerEvent<HTMLElement>) => {
    e.currentTarget.style.removeProperty('rotate')
  }
  return { onPointerMove, onPointerLeave }
}

// ─── Text that decodes on hover (LockIT! landing scramble) ────────────────────────────────────

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const LOWER = 'abcdefghijklmnopqrstuvwxyz'

/** The real text stays in the DOM for everyone; the scrambled copy is painted on top. */
export function Scramble({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    const host = el?.parentElement
    if (!el || !host || isCoarsePointer() || prefersReducedMotion()) return
    let id = 0
    const pick = (i: number) => {
      const set = text[i] === text[i].toUpperCase() ? UPPER : LOWER
      return set[Math.floor(Math.random() * set.length)]
    }
    const run = () => {
      window.clearInterval(id)
      let frame = 0
      id = window.setInterval(() => {
        frame++
        const revealed = Math.floor(frame / 1.6)
        if (revealed >= text.length) {
          window.clearInterval(id)
          delete el.dataset.live
          return
        }
        el.dataset.live = scramble(text, revealed, pick)
      }, 30)
    }
    host.addEventListener('pointerenter', run)
    return () => {
      window.clearInterval(id)
      host.removeEventListener('pointerenter', run)
      delete el.dataset.live
    }
  }, [text])

  return (
    <span className="scr" ref={ref}>
      {text}
    </span>
  )
}

// ─── Back to top with a progress ring (Orpetron score gauges, Awwwards back-to-top) ───────────

const RING = 2 * Math.PI * 21

export function TopRing({ label }: { label: string }) {
  const btn = useRef<HTMLButtonElement>(null)
  const arc = useRef<SVGCircleElement>(null)

  useEffect(() => {
    const el = btn.current
    const c = arc.current
    if (!el || !c) return
    const footer = document.querySelector('.footer')
    let nearFooter = false
    const io = footer
      ? new IntersectionObserver(([e]) => {
          nearFooter = e.isIntersecting
          el.toggleAttribute('data-away', nearFooter)
        })
      : null
    if (footer) io?.observe(footer)
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        c.style.strokeDashoffset = (RING * (1 - self.progress)).toFixed(2)
        el.toggleAttribute('data-on', window.scrollY > window.innerHeight * 0.9)
      },
    })
    c.style.strokeDashoffset = String(RING)
    return () => {
      st.kill()
      io?.disconnect()
    }
  }, [])

  return (
    <button ref={btn} type="button" className="topring" aria-label={label} onClick={() => scrollToY(0)}>
      <svg className="topring__ring" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <circle cx="24" cy="24" r="21" className="topring__track" />
        <circle ref={arc} cx="24" cy="24" r="21" className="topring__arc" style={{ strokeDasharray: RING }} />
      </svg>
      <ArrowUp size={18} weight="bold" aria-hidden="true" />
    </button>
  )
}

// ─── Giant wordmark at the foot of the page (Expo App Awards ghost title, in Doto) ─────────────

export function Wordmark({ word }: { word: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
      el.dataset.in = 'true'
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        el.dataset.in = 'true'
        io.disconnect()
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div className="wordmark" ref={ref} aria-hidden="true" inert>
      {word.split('').map((ch, i) => (
        <span key={i} style={{ '--i': i } as CSSProperties}>
          {ch}
        </span>
      ))}
    </div>
  )
}
