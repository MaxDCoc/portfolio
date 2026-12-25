import { useEffect, useRef, useState } from 'react'
import type { ProjectSlug } from '../content/slugs'
import { useReducedMotion } from '../lib/motion'
import { latest } from '../lib/seen'
import { REST } from '../lib/turns'
import { Mini } from './minis/Minis'
import { useReplay } from './minis/useReplay'

/**
 * The preview of a project that is not in the featured grid, large, beside the title of its page.
 * It plays when it is seen, again when the pointer reaches it, and from time to time while it stays
 * in sight, with the same rest as on the cards. Its figures are text, so a screen reader gets them too.
 */
export function CaseMini({ slug }: { slug: ProjectSlug }) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const { take, leaving, replay, again } = useReplay()
  const [visible, setVisible] = useState(false)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        const on = latest(entries).isIntersecting
        setVisible(on)
        if (on) setSeen(true)
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!visible || leaving || reducedMotion) return
    const id = window.setTimeout(again, REST)
    return () => window.clearTimeout(id)
  }, [visible, leaving, reducedMotion, take, again])

  return (
    <div
      ref={ref}
      className="case__mini"
      data-inview={seen || undefined}
      data-leaving={leaving || undefined}
      data-again={take > 0 || undefined}
      onPointerEnter={replay}
    >
      <Mini key={take} slug={slug} />
    </div>
  )
}
