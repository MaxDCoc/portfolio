import { useEffect, useRef, type ReactNode } from 'react'
import { gaze } from '../lib/gaze'
import { prefersReducedMotion } from '../lib/motion'
import { gsap } from '../lib/smooth'
import { latest } from '../lib/seen'
import './squirrel.css'

/**
 * The LockIT! squirrel, seen from the front, peeking over the contact form. The face, the ears and the
 * silhouette are the paths of the brand manual, in their own proportions, with nothing added.
 */
const EAR_L =
  'M20.32 33.65C17.97 30.91 15.13 26.54 14 20.59C12.47 12.55 14.86 5.93 16.69 2.33L30.6 23.72C27.55 25.43 24.88 27.65 22.65 30.35C21.8 31.38 21.02 32.49 20.32 33.65Z'
const EAR_R =
  'M57.85 23.72L71.77 2.33C73.59 5.93 75.98 12.55 74.45 20.59C73.32 26.53 70.48 30.91 68.13 33.65C67.44 32.49 66.65 31.39 65.8 30.35C63.57 27.65 60.9 25.43 57.85 23.72Z'
// The head and the cheeks. Longer than the original at the bottom, which stays behind the form.
const BODY =
  'M1.42 104L1.42 57.26C1.42 55.36 2.91 53.83 4.8 53.77L13.83 53.48C15.96 53.41 17.66 51.61 17.61 49.47C17.52 45.56 18.2 37.99 23.75 31.25C30.81 22.69 40.52 21.57 43.33 21.43C43.59 21.42 43.85 21.41 44.13 21.41C44.48 21.41 44.81 21.42 45.12 21.43C47.93 21.57 57.64 22.69 64.7 31.25C70.25 37.99 70.93 45.56 70.84 49.47C70.8 51.61 72.49 53.41 74.62 53.48L83.65 53.77C85.54 53.83 87.03 55.36 87.03 57.26L87.03 104Z'
const FUR =
  'M66.16 28.45C66.83 28.22 67.82 27.73 68.68 26.77C69.76 25.57 70.07 24.22 70.16 23.52C70.19 23.33 70.14 23.14 70.02 22.99C69.9 22.84 69.72 22.74 69.53 22.72L69.13 22.68C69.4 22.49 69.66 22.28 69.92 22.07C70.84 21.29 71.69 20.41 72.43 19.45C72.61 19.21 72.62 18.88 72.46 18.63C72.3 18.37 71.99 18.25 71.7 18.32L69.97 18.71C70.26 17.97 70.51 17.2 70.71 16.43C71.31 14.14 71.5 11.76 71.26 9.36C71.23 9.05 71.01 8.8 70.72 8.73C70.42 8.66 70.11 8.79 69.95 9.05L61.11 23.38C61 23.56 60.97 23.78 61.04 23.98C61.11 24.18 61.26 24.34 61.46 24.41C62.17 24.69 62.83 25.08 63.41 25.57C64.2 26.24 64.85 27.1 65.27 28.07C65.38 28.33 65.64 28.49 65.92 28.49C66 28.49 66.08 28.48 66.16 28.45ZM25.38 25.57C25.96 25.08 26.62 24.69 27.33 24.41C27.53 24.34 27.68 24.18 27.75 23.98C27.82 23.78 27.79 23.56 27.68 23.38L18.84 9.05C18.68 8.79 18.37 8.66 18.07 8.73C17.78 8.8 17.56 9.05 17.53 9.36C17.29 11.76 17.48 14.14 18.08 16.43C18.28 17.2 18.53 17.97 18.82 18.71L17.09 18.32C16.79 18.25 16.49 18.37 16.33 18.63C16.17 18.88 16.18 19.21 16.36 19.44C17.1 20.41 17.94 21.29 18.87 22.07C19.13 22.28 19.39 22.49 19.66 22.68L19.26 22.72C19.07 22.74 18.89 22.84 18.77 22.99C18.65 23.14 18.6 23.34 18.63 23.53C18.72 24.22 19.04 25.57 20.11 26.77C20.97 27.73 21.96 28.22 22.63 28.45C22.71 28.48 22.79 28.49 22.87 28.49C23.15 28.49 23.41 28.33 23.52 28.07C23.94 27.1 24.59 26.24 25.38 25.57Z'
const EYES =
  'M29.33 49.56C30.89 49.28 31.82 48.22 32.17 47.81C33.8 45.93 34.22 43.05 33.19 40.81C32.93 40.22 32.37 39.01 31.06 38.47C29.3 37.75 27.59 38.8 27.27 39.02C26.04 39.85 25.64 41.05 25.31 42.02C24.73 43.75 24.73 45.47 25.32 47.01C25.58 47.7 25.98 48.75 27.05 49.3C27.57 49.57 28.09 49.64 28.51 49.64C28.87 49.64 29.16 49.59 29.33 49.56ZM59.12 49.56C59.29 49.59 59.58 49.64 59.94 49.64C60.36 49.64 60.88 49.57 61.4 49.3C62.47 48.75 62.87 47.7 63.14 47.01C63.72 45.47 63.73 43.75 63.14 42.02C62.82 41.05 62.41 39.85 61.18 39.02C60.86 38.8 59.15 37.75 57.39 38.47C56.08 39.01 55.53 40.22 55.26 40.81C54.23 43.05 54.65 45.93 56.29 47.81C56.63 48.22 57.56 49.28 59.12 49.56Z'
const CHEEKS =
  'M34.08 59.2C34.47 59.2 34.79 58.89 34.79 58.49L34.79 55.82C34.79 53.92 33.25 52.38 31.35 52.38L28.14 52.38C27.75 52.38 27.43 52.7 27.43 53.09C27.43 53.48 27.75 53.8 28.14 53.8L31.35 53.8C32.46 53.8 33.37 54.71 33.37 55.82L33.37 58.49C33.37 58.89 33.69 59.2 34.08 59.2ZM53.66 55.82L53.66 58.49C53.66 58.89 53.98 59.2 54.37 59.2C54.76 59.2 55.08 58.89 55.08 58.49L55.08 55.82C55.08 54.71 55.99 53.8 57.1 53.8L60.31 53.8C60.71 53.8 61.03 53.48 61.03 53.09C61.03 52.7 60.71 52.38 60.31 52.38L57.1 52.38C55.21 52.38 53.66 53.92 53.66 55.82Z'
const NOSE =
  'M41.1 58.29C42.03 58.77 43.08 59.01 44.14 58.98L44.34 58.98C44.36 58.98 44.38 58.98 44.41 58.97L44.44 58.97C45.46 58.97 46.47 58.74 47.35 58.29C47.85 58.04 48.31 57.72 48.72 57.35L51.19 59.08C51.31 59.16 51.44 59.2 51.58 59.2C51.8 59.2 52 59.1 52.13 58.92C52.34 58.61 52.27 58.19 51.96 57.98L49.15 56.01C49.14 56 49.13 55.98 49.11 55.97C49.06 55.92 48.99 55.88 48.92 55.85L44.46 52.72C44.45 52.71 44.43 52.7 44.42 52.69C44.41 52.69 44.4 52.68 44.4 52.68C44.26 52.6 44.08 52.6 43.94 52.68C43.91 52.69 43.88 52.71 43.85 52.74L36.48 57.98C36.18 58.2 36.11 58.62 36.33 58.92C36.53 59.21 36.97 59.29 37.26 59.08L39.71 57.33C40.13 57.71 40.6 58.03 41.1 58.29Z'
const MOUTH =
  'M48.52 61.87C48.33 61.87 48.15 61.93 48.01 62.06L45.64 64.31L42.81 64.31L40.44 62.06C40.16 61.79 39.71 61.81 39.44 62.09C39.31 62.23 39.24 62.41 39.24 62.6C39.25 62.79 39.33 62.97 39.46 63.1L41.58 65.1L39.77 67.57C39.54 67.89 39.61 68.33 39.93 68.57C40.23 68.79 40.7 68.72 40.92 68.41L42.88 65.73L45.57 65.73L47.53 68.41C47.66 68.59 47.88 68.7 48.1 68.7C48.26 68.7 48.4 68.66 48.52 68.57C48.68 68.45 48.78 68.29 48.81 68.1C48.84 67.91 48.79 67.72 48.68 67.57L46.87 65.1L48.99 63.1C49.13 62.96 49.2 62.79 49.21 62.6C49.21 62.41 49.14 62.23 49.01 62.09C48.88 61.95 48.71 61.87 48.52 61.87Z'

/** In units of the drawing: how far down it hides, how far the face turns, and how much more the eyes do. */
const HIDDEN = 92
const FACE = { x: 2.6, y: 1.8 }
const EYES_MORE = { x: 1.6, y: 1.1 }
/** Distance to the pointer, in widths of the drawing, from which the face is turned all the way. */
const REACH = 1.2
/** Resting on the form, down and to the left: where it wants you to look. */
const AT_FORM = { x: -0.55, y: 0.8 }

/**
 * Comes up from behind the form when its door opens. Its face follows the pointer, or the field being
 * written in, and it hops when a message is sent. Decoration: the LCD already says it.
 */
export default function Squirrel({ happy }: { happy: boolean }): ReactNode {
  const ref = useRef<SVGSVGElement>(null)

  // Up it comes, once the door is out of the way.
  useEffect(() => {
    const body = ref.current?.querySelector('.sq__rise')
    if (!body) return
    if (prefersReducedMotion()) {
      gsap.set(body, { y: 0 })
      return
    }
    const tween = gsap.fromTo(body, { y: HIDDEN }, { y: 0, duration: 0.95, delay: 0.6, ease: 'back.out(1.35)' })
    return () => {
      tween.kill()
    }
  }, [])

  // A message went out: a few hops.
  useEffect(() => {
    const body = ref.current?.querySelector('.sq__rise')
    if (!happy || !body || prefersReducedMotion()) return
    const hops = gsap.fromTo(body, { y: 0 }, { y: -5, duration: 0.2, delay: 0.2, ease: 'sine.out', yoyo: true, repeat: 7, overwrite: true })
    return () => {
      hops.progress(1).kill()
    }
  }, [happy])

  // The face and the eyes. They only listen while the squirrel is on the screen.
  useEffect(() => {
    const svg = ref.current
    if (!svg || prefersReducedMotion()) return
    const face = svg.querySelector('.sq__face')
    const eyes = svg.querySelector('.sq__eyes')
    const set = { duration: 0.45, ease: 'power3' }
    const moves = [gsap.quickTo(face, 'x', set), gsap.quickTo(face, 'y', set), gsap.quickTo(eyes, 'x', set), gsap.quickTo(eyes, 'y', set)]
    const look = ({ x, y }: { x: number; y: number }) => {
      for (const [i, v] of [x * FACE.x, y * FACE.y, x * EYES_MORE.x, y * EYES_MORE.y].entries()) moves[i](v)
    }
    const lookAt = (x: number, y: number) => {
      const box = svg.getBoundingClientRect()
      // The eyes are at 60 percent of the height of the drawing.
      look(gaze(x - (box.left + box.width / 2), y - (box.top + box.height * 0.6), box.width * REACH))
    }
    const onPointer = (e: PointerEvent) => lookAt(e.clientX, e.clientY)
    const stopLooking = () => {
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerdown', onPointer)
    }
    const onFocus = (e: FocusEvent) => {
      const box = (e.target as Element).getBoundingClientRect()
      lookAt(box.left + box.width / 2, box.top + box.height / 2)
    }

    const locker = svg.closest<HTMLElement>('.locker')
    locker?.addEventListener('focusin', onFocus)
    const io = new IntersectionObserver((entries) => {
      if (latest(entries).isIntersecting) {
        window.addEventListener('pointermove', onPointer, { passive: true })
        window.addEventListener('pointerdown', onPointer, { passive: true })
      } else {
        stopLooking()
      }
    })
    io.observe(svg)
    look(AT_FORM)
    return () => {
      io.disconnect()
      locker?.removeEventListener('focusin', onFocus)
      stopLooking()
      gsap.killTweensOf([face, eyes])
    }
  }, [])

  return (
    <svg ref={ref} className="sq" viewBox="-3 -4 94.45 80" aria-hidden="true" focusable="false">
      <clipPath id="squirrel-edge">
        <rect x="-20" y="-60" width="130" height="136" />
      </clipPath>
      <g clipPath="url(#squirrel-edge)">
        <g className="sq__rise" transform={`translate(0 ${HIDDEN})`}>
          <path className="sq__cut" d={EAR_L + EAR_R + BODY} />
          <path className="sq__line" d={EAR_L + EAR_R} />
          <path className="sq__mark" d={FUR} />
          <path className="sq__line" d={BODY} />
          <g className="sq__face">
            <path className="sq__mark sq__eyes" d={EYES} />
            <path className="sq__mark" d={CHEEKS + NOSE + MOUTH} />
          </g>
        </g>
      </g>
    </svg>
  )
}
