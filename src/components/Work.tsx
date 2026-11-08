import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { ArrowRight, ArrowUpRight } from '@phosphor-icons/react'
import { FEATURED, REST } from '../content/projects'
import type { Kind, Project } from '../content/types'
import type { ProjectSlug } from '../content/slugs'
import { fill } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { Link } from '../lib/router'
import { gsap, loadFlip } from '../lib/smooth'
import { isCoarsePointer, prefersReducedMotion } from '../lib/motion'
import { Cover } from './Covers'
import { Magnetic } from './Magnetic'
import { RevealText } from './Reveal'
import './work.css'

/** Plate colors belong to each project, not to the page theme: they are the project's own cover. */
const PLATE: Record<string, { bg: string; fg: string; tone: 'dark' | 'light' }> = {
  lockit: { bg: '#2a2050', fg: '#f3f0ff', tone: 'dark' },
  crowdwisdom: { bg: '#0f1713', fg: '#e9f3ed', tone: 'dark' },
  climax: { bg: '#071a33', fg: '#e8f3ff', tone: 'dark' },
  cheprecio: { bg: '#dfe3ea', fg: '#10131a', tone: 'light' },
}
const DEFAULT_PLATE = { bg: '#14161b', fg: '#edeef1', tone: 'dark' as const }
const plateOf = (slug: string) => PLATE[slug] ?? DEFAULT_PLATE

function FeaturedCard({ project, index }: { project: Project; index: number }) {
  const { t, lang, pick } = useI18n()
  const plate = plateOf(project.slug)
  const live = project.links.find((l) => l.kind === 'live')
  const code = project.links.find((l) => l.kind === 'code')

  return (
    <article
      className="fcard"
      data-tone={plate.tone}
      style={{ '--plate-bg': plate.bg, '--plate-fg': plate.fg, '--i': index } as CSSProperties}
    >
      <div className="fcard__body">
        <div>
          <p className="fcard__period">{pick(project.period)}</p>
          <h3 className="fcard__title">{project.title}</h3>
          <p className="fcard__tagline">{pick(project.tagline)}</p>
        </div>

        <ul className="fcard__metrics">
          {project.metrics.slice(0, 3).map((m) => (
            <li key={m.label.en}>
              <span className="dot fcard__num">{pick(m.value)}</span>
              <span className="fcard__label">{pick(m.label)}</span>
            </li>
          ))}
        </ul>

        <div>
          <ul className="fcard__stack">
            {project.stack.slice(0, 6).map((s) => (
              <li key={s} className="chip">
                {s}
              </li>
            ))}
          </ul>
          <div className="fcard__actions">
            <Magnetic>
              <Link className="btn" to={`/work/${project.slug}`}>
                {t.work.caseStudy}
                <ArrowRight size={18} weight="bold" aria-hidden="true" />
              </Link>
            </Magnetic>
            {live && (
              <a className="btn btn--ghost" href={live.href} target="_blank" rel="noopener noreferrer">
                {t.work.live}
                <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
                <span className="sr-only"> ({t.a11y.external})</span>
              </a>
            )}
            {code && !live && (
              <a className="btn btn--ghost" href={code.href} target="_blank" rel="noopener noreferrer">
                {t.work.code}
                <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
                <span className="sr-only"> ({t.a11y.external})</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <Link className="fcard__media" to={`/work/${project.slug}`} tabIndex={-1} aria-hidden="true">
        <Cover slug={project.slug} lang={lang} />
      </Link>
    </article>
  )
}

export function Work() {
  const { t, lang, pick } = useI18n()
  const rootRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const peekRef = useRef<HTMLDivElement>(null)
  const flip = useRef<Awaited<ReturnType<typeof loadFlip>> | null>(null)
  const flipState = useRef<unknown>(null)
  const [filter, setFilter] = useState<Kind | 'all'>('all')
  const [peek, setPeek] = useState<ProjectSlug | null>(null)

  const kinds = useMemo(() => Array.from(new Set(REST.flatMap((p) => p.kinds))), [])
  const visible = (p: Project) => filter === 'all' || p.kinds.includes(filter)
  const shown = REST.filter(visible).length

  // Stacked cards: the one underneath recedes while the next one slides over it.
  useEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return
    const mm = gsap.matchMedia()
    mm.add(
      '(min-width: 768px)',
      () => {
        const cards = gsap.utils.toArray<HTMLElement>('.fcard', root)
        cards.forEach((card, i) => {
          const next = cards[i + 1]
          if (!next) return
          gsap.to(card, {
            scale: 0.93,
            opacity: 0.45,
            transformOrigin: '50% 0%',
            ease: 'none',
            scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 28%', scrub: true },
          })
        })
      },
      root,
    )
    return () => mm.revert()
  }, [])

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

  const peekPlate = peek ? plateOf(peek) : DEFAULT_PLATE

  return (
    <section className="section work" id="work" aria-labelledby="work-title" ref={rootRef}>
      <div className="wrap">
        <div className="work__head">
          <RevealText as="h2" className="h2" id="work-title">
            {t.work.title}
          </RevealText>
          <p className="lead">{t.work.lead}</p>
        </div>

        <div className="fstack">
          {FEATURED.map((p, i) => (
            <FeaturedCard key={p.slug} project={p} index={i} />
          ))}
        </div>

        <div className="index">
          <div className="index__head">
            <h3 className="h3 index__title">{t.work.more}</h3>
            <div className="filters" role="group" aria-label={t.a11y.filter}>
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
                  <span className="irow__title">{p.title}</span>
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
