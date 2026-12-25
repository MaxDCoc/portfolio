import { useCallback, useEffect, useState } from 'react'

/** The preview fades out before it starts over, so it never blinks. Same time as in minis.css. */
const FADE = 320

/** Plays a preview from the start: at once with `replay`, or after fading out with `again`. */
export function useReplay(onStart?: () => void) {
  const [take, setTake] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const replay = useCallback(() => {
    setLeaving(false)
    setTake((n) => n + 1)
    onStart?.()
  }, [onStart])
  const again = useCallback(() => setLeaving(true), [])

  useEffect(() => {
    if (!leaving) return
    const id = window.setTimeout(replay, FADE)
    return () => window.clearTimeout(id)
  }, [leaving, replay])

  return { take, leaving, replay, again }
}
