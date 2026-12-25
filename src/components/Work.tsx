import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { ArrowUpRight } from '@phosphor-icons/react'
import { REST } from '../content/projects'
import type { Kind, Project } from '../content/types'
import type { ProjectSlug } from '../content/slugs'
import { fill } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { Link } from '../lib/router'
import { gsap, loadFlip } from '../lib/smooth'
import { isCoarsePointer, prefersReducedMotion } from '../lib/motion'
import { plateOf } from '../lib/plates'
import { Cover } from './Covers'
import { FeaturedGrid } from './FeaturedGrid'
import { RevealText } from './Reveal'
import './work.css'

export function Work() {
  const { t, lang, pick } = useI18n()
  const listRef = useRef<HTMLUListElement>(null)
  const peekRef = useRef<HTMLDivElement>(null)
  const flip = useRef<Awaited<ReturnType<typeof loadFlip>> | null>(null)
  const flipState = useRef<unknown>(null)
  const [filter, setFilter] = useState<Kind | 'all'>('all')
  const [peek, setPeek] = useState<ProjectSlug | null>(null)
  const filtersRef = useRef<HTMLDivElement>(null)
  const glideRef = useRef<HTMLSpanElement>(null)

  const kinds = useMemo(() => Array.from(new Set(REST.flatMap((p) => p.kinds))), [])
  const visible = (p: Project) => filter === 'all' || p.kinds.includes(filter)
  const shown = REST.filter(visible).length

  // Filtering: rows glide to their new places instead of jumping.
  useEffect(() => {
    loadFlip().then((F) => {
      flip.current = F
    })
  }, [])
  const onFilter = (next: Kind | 'all') => {
    if (next === filter) return
    if (listRef.current && flip.current) flipState.current = flip.current.getState(listRef.current.querySelectorAll('[data-flip]'))
    setFilter(next)
  }
  useLayoutEffect(() => {
    const state = flipState.current as Parameters<NonNullable<typeof flip.current>['from']>[0] | null
    flipState.current = null
    if (!state || !flip.current || !listRef.current || prefersReducedMotion()) return
    flip.current.from(state, {
      targets: listRef.current.querySelectorAll('[data-flip]'),
      duration: 0.6,
      ease: 'power3.inOut',
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, delay: 0.2 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.2 }),
    })
  }, [filter])

  // A dark pill slides under the active filter, so the change reads as one movement.
  useLayoutEffect(() => {
    const box = filtersRef.current
    const glide = glideRef.current
    if (!box || !glide) return
    const place = () => {
      const on = box.querySelector<HTMLElement>('[aria-pressed="true"]')
      if (!on) return
      glide.style.width = `${on.offsetWidth}px`
      glide.style.height = `${on.offsetHeight}px`
      glide.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`
      box.dataset.glide = 'true'
    }
    place()
    const ro = new ResizeObserver(place)
    box.querySelectorAll('.filter').forEach((b) => ro.observe(b))
    return () => ro.disconnect()
  }, [filter, lang])

  // The peek preview follows the pointer on devices that can hover.
  useEffect(() => {
    const el = peekRef.current
    if (!el || isCoarsePointer() || prefersReducedMotion()) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.55, ease: 'power3' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3' })
    const move = (e: PointerEvent) => {
      xTo(e.clientX + 28)
      yTo(e.clientY - 150)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])

  const peekPlate = plateOf(peek)

  return (
    <section className="section work" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <div className="work__head">
          <RevealText as="h2" className="h2" id="work-title">
            {t.work.title}
          </RevealText>
          <p className="lead">{t.work.lead}</p>
        </div>

        <FeaturedGrid />

        <div className="index">
          <div className="index__head">
            <h3 className="h3 index__title">{t.work.more}</h3>
            <div className="filters" role="group" aria-label={t.a11y.filter} ref={filtersRef}>
              <span className="filters__glide" ref={glideRef} aria-hidden="true" />
              {(['all', ...kinds] as (Kind | 'all')[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  className="filter chip"
                  aria-pressed={filter === k}
                  onClick={() => onFilter(k)}
                >
                  {t.work.filters[k]}
                </button>
              ))}
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            {fill(t.work.shown, { n: shown })}
          </p>

          <ul className="index__list" ref={listRef}>
            {REST.map((p) => (
              <li key={p.slug} data-flip hidden={!visible(p)}>
                <Link
                  className="irow"
                  to={`/work/${p.slug}`}
                  onPointerEnter={() => setPeek(p.slug)}
                  onPointerLeave={() => setPeek(null)}
                  onFocus={() => setPeek(p.slug)}
                  onBlur={() => setPeek(null)}
                >
                  <span className="irow__title">{pick(p.title)}</span>
                  <span className="irow__tagline">{pick(p.tagline)}</span>
                  <span className="irow__kinds">{p.kinds.map((k) => t.work.filters[k]).join(', ')}</span>
                  <span className="irow__period">{pick(p.period)}</span>
                  <ArrowUpRight className="irow__arrow" size={22} weight="bold" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div
        className="peek"
        ref={peekRef}
        data-on={peek !== null}
        aria-hidden="true"
        style={{ '--plate-bg': peekPlate.bg, '--plate-fg': peekPlate.fg } as CSSProperties}
      >
        {peek && <Cover key={peek} slug={peek} lang={lang} />}
      </div>
    </section>
  )
}
