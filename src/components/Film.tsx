import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from '@phosphor-icons/react'
import { plays } from '../lib/clips'
import { useI18n } from '../lib/i18n'
import { savesData, useReducedMotion } from '../lib/motion'
import { latest } from '../lib/seen'
import './clip.css'

/** Long enough that scrolling past does not download anything. */
const DWELL = 300

interface FilmProps {
  src: string
  still?: string
  size: [number, number]
  label: string
  /** False while something covers it: then it waits, and its button cannot be reached. */
  active?: boolean
}

/**
 * A short silent film with a place of its own on the page. It goes round while it is on the
 * screen, and its button stops it. With reduced motion or data saver on it waits, on its still,
 * for the visitor to start it.
 */
export function Film({ src, still, size, label, active = true }: FilmProps) {
  const { t } = useI18n()
  const reducedMotion = useReducedMotion()
  const quiet = reducedMotion || savesData()
  const ref = useRef<HTMLVideoElement>(null)
  const [seen, setSeen] = useState(false)
  const [choice, setChoice] = useState<boolean | null>(null)
  const on = active && plays({ seen, choice, quiet })

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const io = new IntersectionObserver((entries) => setSeen(latest(entries).isIntersecting), { threshold: 0.5 })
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

  // Out of sight it is stopped, but the button keeps saying what it will do once it is back.
  const going = choice ?? !quiet
  return (
    <div className="clip__frame">
      <video
        ref={ref}
        src={src}
        poster={still}
        width={size[0]}
        height={size[1]}
        aria-label={label}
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
  )
}
