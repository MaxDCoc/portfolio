import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from '@phosphor-icons/react'
import { CLIP_NOTES } from '../content/clips'
import type { ProjectSlug } from '../content/slugs'
import { clipOf, plays, stillOf } from '../lib/clips'
import { useI18n } from '../lib/i18n'
import { savesData, useReducedMotion } from '../lib/motion'
import './clip.css'

/** Long enough that scrolling past does not download anything. */
const DWELL = 300

/**
 * The clip of a project, with a place of its own on the page. It goes round while it is on the
 * screen, and its button stops it. With reduced motion or data saver on it waits, on its still,
 * for the visitor to start it. (On the featured cards the clips are played by ProjectClip.)
 */
export function ClipPlayer({ slug, caption }: { slug: ProjectSlug; /** In place of the clip's own note. */ caption?: string }) {
  const { t, pick } = useI18n()
  const reducedMotion = useReducedMotion()
  const quiet = reducedMotion || savesData()
  const ref = useRef<HTMLVideoElement>(null)
  const [seen, setSeen] = useState(false)
  const [choice, setChoice] = useState<boolean | null>(null)
  const src = clipOf(slug)
  const info = CLIP_NOTES[slug]
  const on = plays({ seen, choice, quiet })

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.5 })
    io.observe(video)
    return () => io.disconnect()
  }, [src])

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (!on) {
      video.pause()
      return
    }
    const start = () => {
      video.muted = true
      // A browser may refuse to start it by itself: then the button has to offer to play it.
      video.play().catch((e: unknown) => {
        if (e instanceof DOMException && e.name === 'NotAllowedError') setChoice(false)
      })
    }
    const id = window.setTimeout(start, choice ? 0 : DWELL)
    return () => window.clearTimeout(id)
  }, [on, choice])

  if (!src || !info) return null
  // Out of sight it is stopped, but the button keeps saying what it will do once it is back.
  const going = choice ?? !quiet
  return (
    <figure className="clip" data-phone={info.size[1] > info.size[0] || undefined}>
      <div className="clip__frame">
        <video
          ref={ref}
          src={src}
          poster={stillOf(slug)}
          width={info.size[0]}
          height={info.size[1]}
          aria-label={t.clip.label}
          loop
          muted
          playsInline
          disablePictureInPicture
          preload="none"
        />
        <button type="button" className="clip__button" onClick={() => setChoice(!going)}>
          {going ? <Pause size={18} weight="fill" aria-hidden="true" /> : <Play size={18} weight="fill" aria-hidden="true" />}
          <span className="sr-only">{going ? t.clip.pause : t.clip.play}</span>
        </button>
      </div>
      <figcaption>{caption ?? pick(info.note)}</figcaption>
    </figure>
  )
}
