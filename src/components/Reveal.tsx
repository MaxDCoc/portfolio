import { useEffect, useRef, type ElementType, type PointerEventHandler, type ReactNode } from 'react'
import { gsap, loadSplitText } from '../lib/smooth'
import { prefersReducedMotion } from '../lib/motion'

interface RevealTextProps {
  as?: ElementType
  className?: string
  children: string
  delay?: number
  id?: string
}

/**
 * Headline that rises line by line out of a mask when it enters the viewport.
 * It re-splits itself when the fonts load or the width changes, so line breaks stay correct.
 * Motion has one job here: to show reading order. It is skipped for reduced motion.
 *
 * A new text gets a new element (the key). Undoing the split puts back the text it started from, and
 * that happens after React writes the new one: on the same element, a language switch would leave the
 * headline in the language before.
 */
export function RevealText({ as: Tag = 'h2', className, children, delay = 0, id }: RevealTextProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion()) {
      el.dataset.reveal = 'ready'
      return
    }
    let split: { revert(): void } | undefined
    let cancelled = false
    const start = async () => {
      const SplitText = await loadSplitText()
      if (cancelled) return
      split = SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit(self) {
          el.dataset.reveal = 'ready'
          return gsap.from(self.lines, {
            yPercent: 112,
            duration: 1.1,
            ease: 'expo.out',
            stagger: 0.09,
            delay,
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          })
        },
      })
    }
    // Split only after the display font is in, otherwise the lines are measured wrong.
    document.fonts.ready.then(start)
    return () => {
      cancelled = true
      split?.revert()
    }
  }, [children, delay])

  return (
    <Tag key={children} ref={ref} id={id} className={className} data-reveal="pending">
      {children}
    </Tag>
  )
}

interface FadeProps {
  as?: ElementType
  className?: string
  children: ReactNode
  /** Seconds. */
  delay?: number
  onPointerMove?: PointerEventHandler<HTMLElement>
  onPointerLeave?: PointerEventHandler<HTMLElement>
}

/** A restrained block reveal: a short rise and fade, once. */
export function Fade({ as: Tag = 'div', className, children, delay = 0, onPointerMove, onPointerLeave }: FadeProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    // A context reverts the inline "from" styles on cleanup. Killing the tween would leave the
    // element at opacity 0 and the next run (React StrictMode) would animate from 0 to 0.
    const ctx = gsap.context(() => {
      gsap.from(el, {
        opacity: 0,
        y: 22,
        duration: 0.9,
        delay,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      })
    }, el)
    return () => ctx.revert()
  }, [delay])

  return (
    <Tag ref={ref} className={className} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      {children}
    </Tag>
  )
}
