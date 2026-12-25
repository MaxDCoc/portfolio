import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from '@phosphor-icons/react'
import { HERO_PHOTOS } from '../content/heroPhotos'
import { SITE } from '../content/site'
import { shot } from '../lib/assets'
import { plays } from '../lib/clips'
import { localTime } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { savesData, useReducedMotion, whenIdle } from '../lib/motion'
import { HOLD, TURN, layerOf, nextSlide } from '../lib/slides'
import { latest } from '../lib/seen'
import { SpinBadge } from './fx/Fx'

const COUNT = HERO_PHOTOS.length + 1
const START = { at: 0, from: null as number | null }

/**
 * The person, on an orange locker door. Every few seconds one of the event photos rises over the
 * door and the blue display says what it is; then the portrait comes back. It waits for the page to
 * be loaded and idle, stops out of view, and has a pause button. With reduced motion or data saver
 * on, the portrait stays until the visitor presses play.
 */
export function HeroPhotos() {
  const { t, lang, pick } = useI18n()
  const reducedMotion = useReducedMotion()
  const quiet = reducedMotion || savesData()
  const ref = useRef<HTMLElement>(null)
  const photos = useRef<(HTMLImageElement | null)[]>([])
  const asked = useRef(false)
  const [now, setNow] = useState(() => new Date())
  const [seen, setSeen] = useState(false)
  const [choice, setChoice] = useState<boolean | null>(null)
  const [ready, setReady] = useState(false)
  const [turn, setTurn] = useState(START)
  const on = plays({ seen, choice, quiet })
  const { at, from } = turn

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  // Whoever scrolls back up finds the portrait again.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        const e = latest(entries)
        setSeen(e.intersectionRatio >= 0.3)
        if (!e.isIntersecting) setTurn(START)
      },
      { threshold: [0, 0.3] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // The other photos download only once the page has everything it needs.
  useEffect(() => {
    if (!on || ready) return
    let cancelIdle: (() => void) | undefined
    const arm = () => (cancelIdle = whenIdle(() => setReady(true)))
    if (document.readyState === 'complete') arm()
    else window.addEventListener('load', arm, { once: true })
    return () => {
      window.removeEventListener('load', arm)
      cancelIdle?.()
    }
  }, [on, ready])

  useEffect(() => {
    if (!on || !ready) return
    const next = nextSlide(at, COUNT)
    let id = 0
    const go = () => {
      const img = photos.current[next]
      if (next > 0 && !(img?.complete && img.naturalWidth)) {
        id = window.setTimeout(go, 400)
        return
      }
      asked.current = false
      setTurn({ at: next, from: at })
    }
    id = window.setTimeout(go, asked.current ? 0 : at === 0 ? HOLD.main : HOLD.other)
    return () => window.clearTimeout(id)
  }, [on, ready, at])

  useEffect(() => {
    if (from === null) return
    const id = window.setTimeout(() => setTurn((v) => ({ ...v, from: null })), TURN)
    return () => window.clearTimeout(id)
  }, [from, at])

  const portrait = shot('portrait')
  const going = choice ?? !quiet
  const lines = at === 0 ? [t.hero.based, `${localTime(lang, SITE.timeZone, now)} ${SITE.gmt}`] : HERO_PHOTOS[at - 1].plate[lang]

  return (
    <figure className="hero__visual" ref={ref} data-framed={at !== 0 || undefined}>
      <div className="hero__door" aria-hidden="true">
        <i className="hero__handle" />
      </div>
      {portrait && (
        <img
          className="hero__portrait"
          src={portrait.src}
          srcSet={portrait.srcSet}
          sizes="(min-width: 900px) 35rem, 90vw"
          width={1024}
          height={1024}
          alt={t.hero.photoAlt}
          aria-hidden={at !== 0 || undefined}
          fetchPriority="high"
          decoding="async"
        />
      )}
      {ready &&
        HERO_PHOTOS.map((photo, i) => {
          const img = shot(photo.shot)
          if (!img) return null
          return (
            <div key={photo.shot} className="hero__photo" data-layer={layerOf(i + 1, turn)}>
              <img
                ref={(el) => {
                  photos.current[i + 1] = el
                }}
                src={img.src}
                srcSet={img.srcSet}
                sizes="(min-width: 900px) 33rem, 80vw"
                width={img.width}
                height={img.height}
                alt={pick(photo.alt)}
                fetchPriority="low"
                decoding="async"
              />
            </div>
          )
        })}
      <SpinBadge label={t.nav.contact} text={t.fx.badge} />
      {/* Two lines, like the 16x2 display on the real locker. It writes them again with every photo. */}
      <figcaption className="hero__plate" key={at} data-fresh={at !== 0 || from !== null || undefined}>
        {lines.map((line, i) => (
          <span key={i}>{line}</span>
        ))}
      </figcaption>
      <button
        type="button"
        className="clip__button hero__turns"
        onClick={() => {
          asked.current = !going
          setChoice(!going)
        }}
      >
        {going ? <Pause size={18} weight="fill" aria-hidden="true" /> : <Play size={18} weight="fill" aria-hidden="true" />}
        <span className="sr-only">{going ? t.hero.pausePhotos : t.hero.playPhotos}</span>
      </button>
    </figure>
  )
}
