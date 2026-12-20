import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from './motion'

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

/** Heavier plugins load on demand, so they stay out of the first paint. */
export async function loadSplitText() {
  const { SplitText } = await import('gsap/SplitText')
  gsap.registerPlugin(SplitText)
  return SplitText
}

export async function loadFlip() {
  const { Flip } = await import('gsap/Flip')
  gsap.registerPlugin(Flip)
  return Flip
}

/**
 * One clock for everything: Lenis is driven by the GSAP ticker, ScrollTrigger is
 * updated on every Lenis scroll event, and the WebGL scene renders from the same
 * ticker. That keeps scroll, tweens and the 3D camera in lockstep.
 */
let lenis: Lenis | null = null
let tick: ((time: number) => void) | null = null

export function startSmooth(): void {
  if (lenis || prefersReducedMotion()) return
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, touchMultiplier: 1.2 })
  lenis.on('scroll', ScrollTrigger.update)
  tick = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
}

export function stopSmooth(): void {
  if (tick) gsap.ticker.remove(tick)
  lenis?.destroy()
  lenis = null
  tick = null
}

/** Scroll speed in pixels per frame, signed (negative going up). Zero without smooth scrolling. */
export function scrollVelocity(): number {
  return lenis?.velocity ?? 0
}

// Lenis measures the page a moment after it changes. Right after a page change it would still stop at the
// height of the old one, so both jumps measure again first.
export function scrollToY(y: number, immediate = false): void {
  lenis?.resize()
  if (lenis) lenis.scrollTo(y, { immediate, duration: 1.2 })
  else window.scrollTo({ top: y, behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth' })
}

export function scrollToId(id: string): void {
  const el = document.getElementById(id)
  if (!el) return
  if (!lenis) {
    el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
    return
  }
  // Lenis already reads scroll-padding and scroll-margin, as scrollIntoView does.
  const go = (duration: number, onComplete?: () => void) => {
    lenis?.resize()
    lenis?.scrollTo(el, { offset: 1, duration, onComplete })
  }
  // A section that loads on the way pushes the target down, so it looks once more on arrival.
  // If the visitor scrolls by hand first, Lenis drops the jump and the second look never runs.
  go(1.3, () => go(0.6))
}

/** Lenis does not stop wheel events inside nested scrollers unless told to. */
export function pauseScroll(paused: boolean): void {
  if (!lenis) {
    document.documentElement.style.overflow = paused ? 'hidden' : ''
    return
  }
  if (paused) lenis.stop()
  else lenis.start()
}
