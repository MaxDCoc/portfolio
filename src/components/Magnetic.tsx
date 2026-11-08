import { useEffect, useRef, type ReactNode } from 'react'
import { gsap } from '../lib/smooth'
import { isCoarsePointer, prefersReducedMotion } from '../lib/motion'

interface Props {
  children: ReactNode
  /** How far the element follows the pointer, as a fraction of the distance. */
  strength?: number
  className?: string
}

/**
 * Pulls its child a little towards the pointer when it is close. Motion is
 * feedback here: it tells you the control is live. Off for touch and reduced motion.
 */
export function Magnetic({ children, strength = 0.28, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || isCoarsePointer()) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' })

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      const reach = Math.max(r.width, r.height) * 0.9
      if (Math.hypot(dx, dy) < reach) {
        xTo(dx * strength)
        yTo(dy * strength)
      } else {
        xTo(0)
        yTo(0)
      }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      gsap.set(el, { x: 0, y: 0 })
    }
  }, [strength])

  return (
    <span ref={ref} className={className} style={{ display: 'inline-block' }}>
      {children}
    </span>
  )
}
