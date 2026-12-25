import { useEffect, useRef, useState, type RefObject } from 'react'
import { clipMode, type ClipMode } from '../lib/clips'
import { isCoarsePointer, savesData, useReducedMotion } from '../lib/motion'
import { latest } from '../lib/seen'

/** Long enough that a pointer crossing the grid, or a quick scroll, does not download anything. */
const DWELL: Record<Exclude<ClipMode, 'off'>, number> = { hover: 120, centre: 450 }

export function useClipMode(): ClipMode {
  const reducedMotion = useReducedMotion()
  return clipMode({ reducedMotion, saveData: savesData(), coarse: isCoarsePointer() })
}

/** True while the element crosses the middle line of the screen. One card at a time does. */
export function useCentred(ref: RefObject<HTMLElement | null>, enabled: boolean): boolean {
  const [centred, setCentred] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!enabled || !el) return
    const io = new IntersectionObserver((entries) => setCentred(latest(entries).isIntersecting), { rootMargin: '-50% 0px -50% 0px' })
    io.observe(el)
    return () => {
      io.disconnect()
      setCentred(false)
    }
  }, [ref, enabled])
  return centred
}

/**
 * The real project, running, over its card's preview. Nothing is downloaded until the first time
 * it is wanted, and the preview stays in place until the clip is actually playing, so a slow
 * connection or a browser that refuses to play it never leaves a hole.
 */
export function ProjectClip({
  src,
  wanted,
  mode,
  onCover,
}: {
  src: string
  wanted: boolean
  mode: Exclude<ClipMode, 'off'>
  /** Tells the card when the clip covers its preview, and when it gives it back. */
  onCover: (covered: boolean) => void
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [loaded, setLoaded] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!wanted) return
    const id = window.setTimeout(() => setLoaded(true), DWELL[mode])
    return () => window.clearTimeout(id)
  }, [wanted, mode])

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (!wanted) {
      video.pause()
      return
    }
    video.muted = true
    video.currentTime = 0
    video.play().catch(() => undefined)
  }, [wanted, loaded])

  const open = wanted && playing
  useEffect(() => {
    if (!open) return
    onCover(true)
    return () => onCover(false)
  }, [open, onCover])

  if (!loaded) return null
  return (
    <video
      ref={ref}
      className="feat__clip"
      src={src}
      data-open={open || undefined}
      // With the mouse on the card it goes round; on a phone it plays once and gives the preview back.
      loop={mode === 'hover'}
      muted
      playsInline
      disablePictureInPicture
      preload="auto"
      tabIndex={-1}
      onPlaying={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onEnded={() => setPlaying(false)}
    />
  )
}
