import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ArrowUpRight } from '@phosphor-icons/react'
import { FEATURED } from '../content/projects'
import type { Project } from '../content/types'
import type { ProjectSlug } from '../content/slugs'
import { useI18n } from '../lib/i18n'
import { Link } from '../lib/router'
import { plateOf } from '../lib/plates'
import { clipOf } from '../lib/clips'
import { Mini } from './minis/Minis'
import { ProjectClip, useCentred, useClipMode } from './ProjectClip'
import { useTilt } from './fx/Fx'
import './featured.css'

type Surface = 'plate' | 'surface' | 'sunk' | 'lcd' | 'accent'

/** Each card gets its own ground, so eleven cards never read as one repeated tile. */
const SURFACE: Partial<Record<ProjectSlug, Surface>> = {
  crowdwisdom: 'surface',
  dataleak: 'lcd',
  climax: 'accent',
  auctions: 'sunk',
  deployflow: 'surface',
}
const DOTTED = new Set<ProjectSlug>(['auctions', 'voltcare'])
const WIDE = new Set<ProjectSlug>(['dataleak', 'la-fabiana', 'voltcare'])

function FeaturedCard({ project }: { project: Project }) {
  const { pick } = useI18n()
  const slug = project.slug
  const plate = plateOf(slug)
  // Hovering or focusing a card plays its preview again, as a hint that the case can be touched.
  const [take, setTake] = useState(0)
  const replay = () => setTake((n) => n + 1)
  // The card leans toward the pointer and a soft light follows it (Expo awards tile, CSSDA cards).
  const tilt = useTilt(5)

  // Some projects also have a clip of the real thing, which takes the place of the preview.
  const itemRef = useRef<HTMLLIElement>(null)
  const mode = useClipMode()
  const clip = mode === 'off' ? undefined : clipOf(slug)
  const [held, setHeld] = useState(false)
  const centred = useCentred(itemRef, clip !== undefined && mode === 'centre')

  return (
    <li className="feat__item" style={{ gridArea: slug }} ref={itemRef}>
      <Link
        className="feat__card"
        to={`/work/${slug}`}
        data-slug={slug}
        data-surface={SURFACE[slug] ?? 'plate'}
        data-tone={plate.tone}
        data-dotted={DOTTED.has(slug) || undefined}
        data-wide={WIDE.has(slug) || undefined}
        data-clip={clip ? '' : undefined}
        style={{ '--plate-bg': plate.bg, '--plate-fg': plate.fg } as CSSProperties}
        onPointerEnter={() => {
          replay()
          setHeld(true)
        }}
        onFocus={() => {
          replay()
          setHeld(true)
        }}
        onBlur={() => setHeld(false)}
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={(e: PointerEvent<HTMLElement>) => {
          tilt.onPointerLeave(e)
          setHeld(false)
        }}
      >
        <div className="feat__mini" aria-hidden="true">
          <Mini key={take} slug={slug} />
          {clip && mode !== 'off' && <ProjectClip src={clip} mode={mode} wanted={mode === 'hover' ? held : centred} />}
        </div>
        <div className="feat__text">
          <h3 className="feat__title">{project.title}</h3>
          <p className="feat__tagline">{pick(project.tagline)}</p>
          <div className="feat__foot">
            <ul className="feat__stack">
              {project.stack.slice(0, 3).map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <ArrowUpRight className="feat__arrow" size={20} weight="bold" aria-hidden="true" />
          </div>
        </div>
      </Link>
    </li>
  )
}

/**
 * The eleven featured projects in an asymmetric grid. One observer marks each card as in view the
 * first time it shows up, which is what starts its preview.
 */
export function FeaturedGrid() {
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const items = Array.from(listRef.current?.querySelectorAll<HTMLElement>('.feat__item') ?? [])
    const show = (el: Element) => el.setAttribute('data-inview', 'true')
    if (!('IntersectionObserver' in window)) {
      items.forEach(show)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          show(e.target)
          io.unobserve(e.target)
        }
      },
      { threshold: 0.35 },
    )
    items.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <ul className="feat" ref={listRef}>
      {FEATURED.map((p) => (
        <FeaturedCard key={p.slug} project={p} />
      ))}
    </ul>
  )
}
