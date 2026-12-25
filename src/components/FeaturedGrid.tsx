import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ArrowUpRight } from '@phosphor-icons/react'
import { FEATURED } from '../content/projects'
import type { Project } from '../content/types'
import type { ProjectSlug } from '../content/slugs'
import { useI18n } from '../lib/i18n'
import { Link } from '../lib/router'
import { plateOf } from '../lib/plates'
import { clipOf } from '../lib/clips'
import { useReducedMotion } from '../lib/motion'
import { nextTurn, type Turn } from '../lib/turns'
import { Mini } from './minis/Minis'
import { ProjectClip, useCentred, useClipMode } from './ProjectClip'
import { useTilt } from './fx/Fx'
import './featured.css'

type Surface = 'plate' | 'surface' | 'sunk' | 'lcd' | 'accent'

/** Each card gets its own ground, so thirteen cards never read as one repeated tile. */
const SURFACE: Partial<Record<ProjectSlug, Surface>> = {
  crowdwisdom: 'surface',
  dataleak: 'lcd',
  climax: 'accent',
  auctions: 'sunk',
  deployflow: 'surface',
}
const DOTTED = new Set<ProjectSlug>(['auctions', 'voltcare'])
const WIDE = new Set<ProjectSlug>(['dataleak', 'eike', 'la-fabiana', 'voltcare'])

/** What the grid keeps of each card, to share out the turns: who can be seen, and how to play it again. */
interface Player extends Turn {
  again: () => void
}
type Players = Map<Element, Player>

/** The preview fades out before it starts over, so it never blinks. Same time as in featured.css. */
const FADE = 320

function FeaturedCard({ project, players }: { project: Project; players: Players }) {
  const { pick } = useI18n()
  const slug = project.slug
  const plate = plateOf(slug)
  const itemRef = useRef<HTMLLIElement>(null)
  // Hovering or focusing a card plays its preview again, as a hint that the case can be touched.
  // It also plays again when its video closes, and from time to time when the grid gives it the turn.
  const [take, setTake] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const replay = useCallback(() => {
    setLeaving(false)
    setTake((n) => n + 1)
    const player = itemRef.current && players.get(itemRef.current)
    if (player) player.at = performance.now()
  }, [players])

  useEffect(() => {
    const el = itemRef.current
    if (!el) return
    players.set(el, { visible: false, covered: false, at: 0, again: () => setLeaving(true) })
    return () => void players.delete(el)
  }, [players])

  useEffect(() => {
    if (!leaving) return
    const id = window.setTimeout(replay, FADE)
    return () => window.clearTimeout(id)
  }, [leaving, replay])
  // The card leans toward the pointer and a soft light follows it (Expo awards tile, CSSDA cards).
  const tilt = useTilt(5)

  // Some projects also have a clip of the real thing, which takes the place of the preview.
  const mode = useClipMode()
  const clip = mode === 'off' ? undefined : clipOf(slug)
  const [held, setHeld] = useState(false)
  const centred = useCentred(itemRef, clip !== undefined && mode === 'centre')
  const onCover = useCallback(
    (covered: boolean) => {
      const player = itemRef.current && players.get(itemRef.current)
      if (player) player.covered = covered
      // The video takes a moment to close: the preview starts over once part of it shows.
      if (!covered) setLeaving(true)
    },
    [players],
  )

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
        <div className="feat__mini" aria-hidden="true" data-leaving={leaving || undefined} data-again={take > 0 || undefined}>
          <Mini key={take} slug={slug} />
          {clip && mode !== 'off' && (
            <ProjectClip src={clip} mode={mode} wanted={mode === 'hover' ? held : centred} onCover={onCover} />
          )}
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
 * The thirteen featured projects in an asymmetric grid. One observer follows which cards can be seen:
 * the first time one shows up it is marked, which starts its preview, and from then on the cards in
 * sight take turns to play theirs again (lib/turns.ts).
 */
export function FeaturedGrid() {
  const [players] = useState<Players>(() => new Map())
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const show = (el: Element, player: Player) => {
      if (el.hasAttribute('data-inview')) return
      el.setAttribute('data-inview', 'true')
      player.at = performance.now()
    }
    if (!('IntersectionObserver' in window)) {
      players.forEach((player, el) => show(el, player))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const player = players.get(e.target)
          if (!player) continue
          player.visible = e.isIntersecting
          if (e.isIntersecting) show(e.target, player)
        }
      },
      { threshold: 0.35 },
    )
    players.forEach((_, el) => io.observe(el))
    return () => io.disconnect()
  }, [players])

  useEffect(() => {
    if (reducedMotion) return
    const id = window.setInterval(() => {
      if (document.hidden) return
      const all = [...players.values()]
      all[nextTurn(all, performance.now())]?.again()
    }, 1000)
    return () => window.clearInterval(id)
  }, [players, reducedMotion])

  return (
    <ul className="feat">
      {FEATURED.map((p) => (
        <FeaturedCard key={p.slug} project={p} players={players} />
      ))}
    </ul>
  )
}
