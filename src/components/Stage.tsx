import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from '@phosphor-icons/react'
import { Link } from '../lib/router'
import { useI18n } from '../lib/i18n'
import { useTheme } from '../lib/theme'
import { fill } from '../lib/format'
import { shot } from '../lib/assets'
import { gsap, ScrollTrigger } from '../lib/smooth'
import { canRunScene, clamp, isCoarsePointer, smoothstep, useReducedMotion, whenIdle } from '../lib/motion'
import type { DoorId, SceneHandle } from '../three/LockerScene'
import { Magnetic } from './Magnetic'
import { RevealText } from './Reveal'
import './stage.css'

const DOOR_IDS: DoorId[] = ['small1', 'small2', 'medium', 'medium2', 'large']
const STEP_COUNT = 6

type Status = 'loading' | 'ready' | 'fallback'

/**
 * The final project chapter. One pinned WebGL stage shows the LockIT! locker while the text
 * scrolls over it, and a single number (the timeline) tells the scene where the camera and the
 * parts should be. three.js and the model load only when the chapter gets close, so the
 * personal hero above stays light.
 */
export function Stage() {
  const { t, lang } = useI18n()
  const { theme } = useTheme()
  const reduced = useReducedMotion()
  const [status, setStatus] = useState<Status>('loading')
  const [step, setStep] = useState(-1)
  const [anyOpen, setAnyOpen] = useState(false)
  const [hintDone, setHintDone] = useState(false)

  const sectionRef = useRef<HTMLElement>(null)
  const glRef = useRef<HTMLDivElement>(null)
  const nameRef = useRef<HTMLDivElement>(null)
  const flowRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLElement>(null)
  const stepRefs = useRef<(HTMLElement | null)[]>([])
  const sceneRef = useRef<SceneHandle | null>(null)
  const timelineRef = useRef(0)
  const openDoors = useRef(new Set<DoorId>())

  const latest = useRef({ theme, t, reduced })
  latest.current = { theme, t, reduced }

  // Load three.js and the model on demand: about one screen before the chapter arrives.
  useEffect(() => {
    const mount = glRef.current
    const section = sectionRef.current
    if (!mount || !section) return
    // One canvas per scene instance: a disposed WebGL context can never leak into the next one
    // (React StrictMode mounts, unmounts and mounts again in development).
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    mount.appendChild(canvas)
    let cancelled = false
    let handle: SceneHandle | null = null
    if (!canRunScene()) {
      setStatus('fallback')
      return () => canvas.remove()
    }

    const begin = () => {
      if (cancelled) return
      import('../three/LockerScene')
        .then(({ createLockerScene }) =>
          createLockerScene(canvas, {
            url: `${import.meta.env.BASE_URL}models/lockit.glb`,
            theme: latest.current.theme,
            reducedMotion: latest.current.reduced,
            initialLcd: latest.current.t.story.lcd,
            onDoorChange: (id, open) => {
              if (open) openDoors.current.add(id)
              else openDoors.current.delete(id)
              setAnyOpen(openDoors.current.size > 0)
              if (open) setHintDone(true)
            },
          }),
        )
        .then((h) => {
          if (cancelled) {
            h.dispose()
            return
          }
          handle = h
          sceneRef.current = h
          if (import.meta.env.DEV) (window as unknown as { __locker?: unknown }).__locker = h.debug
          h.setTimeline(timelineRef.current)
          setStatus('ready')
        })
        .catch((err: unknown) => {
          // The page still works without WebGL: the poster image stays and the story is plain text.
          console.error('[locker] 3D scene unavailable', err)
          if (!cancelled) setStatus('fallback')
        })
    }

    // Nothing heavy loads with the page. When the chapter is near, wait for an idle moment and start.
    let cancelIdle = () => {}
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        cancelIdle = whenIdle(begin)
      },
      { rootMargin: '75% 0px' },
    )
    io.observe(section)

    return () => {
      cancelled = true
      io.disconnect()
      cancelIdle()
      handle?.dispose()
      sceneRef.current = null
      canvas.remove()
    }
  }, [])

  useEffect(() => {
    sceneRef.current?.setTheme(theme)
  }, [theme, status])

  // The locker's LCD narrates whatever the page is showing.
  useEffect(() => {
    const lines = step >= 0 ? t.story.steps[step].lcd : anyOpen ? t.story.lcdOpen : t.story.lcd
    sceneRef.current?.setLcd(lines)
  }, [step, anyOpen, t, status])

  // Scroll -> timeline. Anchors are the scroll positions where each step is centred.
  useEffect(() => {
    const flow = flowRef.current
    const nameEl = nameRef.current
    const bar = barRef.current
    if (!flow || !nameEl) return

    let anchors: { y: number; t: number }[] = []
    const compute = () => {
      const vh = window.innerHeight
      anchors = [{ y: flow.getBoundingClientRect().top + window.scrollY, t: 0 }]
      stepRefs.current.forEach((el, i) => {
        if (!el) return
        const r = el.getBoundingClientRect()
        anchors.push({ y: r.top + window.scrollY + r.height / 2 - vh / 2, t: i + 1 })
      })
    }
    const timelineAt = (y: number) => {
      if (anchors.length < 2) return 0
      if (y <= anchors[0].y) return 0
      for (let i = 1; i < anchors.length; i++) {
        if (y <= anchors[i].y) {
          const a = anchors[i - 1]
          const b = anchors[i]
          return a.t + ((y - a.y) / (b.y - a.y || 1)) * (b.t - a.t)
        }
      }
      return anchors[anchors.length - 1].t
    }

    const setOpacity = gsap.quickSetter(nameEl, 'opacity')
    const setNameY = gsap.quickSetter(nameEl, 'yPercent')
    let lastStep = -2
    const update = () => {
      const T = timelineAt(window.scrollY)
      timelineRef.current = T
      sceneRef.current?.setTimeline(T)
      sceneRef.current?.setInteractive(T < 0.3)
      const k = smoothstep(0, 0.7, T)
      setOpacity(1 - k)
      setNameY(k * 24)
      if (bar) bar.style.transform = `scaleX(${clamp((T - 1) / 5, 0, 1)})`
      const idx = T < 0.6 ? -1 : Math.min(STEP_COUNT - 1, Math.round(T) - 1)
      if (idx !== lastStep) {
        lastStep = idx
        setStep(idx)
      }
    }

    const st = ScrollTrigger.create({
      trigger: flow,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: update,
      onRefresh: () => {
        compute()
        update()
      },
    })
    compute()
    update()
    document.fonts.ready.then(() => ScrollTrigger.refresh())
    return () => st.kill()
  }, [])

  const coarse = typeof window !== 'undefined' && isCoarsePointer()
  const posterLandscape = shot(`poster-landscape-${theme}`)
  const posterPortrait = shot(`poster-portrait-${theme}`)

  return (
    <section
      className="stage"
      id="lockit"
      ref={sectionRef}
      data-status={status}
      data-story={step >= 0}
      data-lang={lang}
      aria-labelledby="lockit-title"
    >
      <div className="stage__pin">
        <div className="stage__name" ref={nameRef} aria-hidden="true">
          <p className="stage__title display">LockIT!</p>
        </div>

        <div className="stage__canvas">
          {posterLandscape && (
            <picture>
              {posterPortrait && <source media="(max-width: 767px)" srcSet={posterPortrait.srcSet} sizes="100vw" />}
              <img
                className="stage__poster"
                src={posterLandscape.src}
                srcSet={posterLandscape.srcSet}
                sizes="100vw"
                alt={t.a11y.lockerStatic}
                width={posterLandscape.width}
                height={posterLandscape.height}
                loading="lazy"
                decoding="async"
              />
            </picture>
          )}
          <div className="stage__gl" ref={glRef} role="img" aria-label={t.a11y.lockerModel} />
        </div>

        <i className="stage__bar" ref={barRef} aria-hidden="true" />
        <ol className="stage__rail" aria-hidden="true">
          {t.story.steps.map((s, i) => (
            <li key={s.id} data-active={step === i}>
              <span>{s.title}</span>
              <i />
            </li>
          ))}
        </ol>
        <p className="stage__hint" data-hidden={hintDone || step >= 0 || status !== 'ready'} aria-hidden="true">
          {coarse ? t.story.hintTouch : t.story.hint}
        </p>
      </div>

      <div className="stage__flow" ref={flowRef}>
        <div className="lockit__intro">
          <div className="lockit__card">
            <p className="lockit__kicker">{t.story.kicker}</p>
            <RevealText as="h2" className="h2" id="lockit-title">
              {t.story.title}
            </RevealText>
            <p className="lockit__lead">{t.story.lead}</p>
            <dl className="lockit__facts">
              {t.story.facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="lockit__actions">
              <Link className="btn btn--ghost btn--sm" to="/work/lockit">
                {t.story.cta}
                <ArrowRight size={16} weight="bold" aria-hidden="true" />
              </Link>
              <Link className="lockit__skip" to="/" hash="work">
                {t.story.skip}
              </Link>
            </div>
          </div>
        </div>

        <div className="story" id="story">
          {t.story.steps.map((s, i) => (
            <article
              key={s.id}
              className="step"
              data-active={step === i}
              ref={(el) => {
                stepRefs.current[i] = el
              }}
              aria-labelledby={`step-${s.id}`}
            >
              <div className="step__card">
                <p className="step__count dot" aria-label={fill(t.a11y.storyProgress, { n: i + 1, total: t.story.steps.length })}>
                  {i + 1}/{t.story.steps.length}
                </p>
                <h3 id={`step-${s.id}`} className="step__title">
                  {s.title}
                </h3>
                <p className="step__body">{s.body}</p>
                <ul className="step__chips">
                  {s.chips.map((c) => (
                    <li key={c} className="chip">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}

          <div className="story__end">
            <Magnetic>
              <Link className="btn" to="/work/lockit">
                {t.story.cta}
                <ArrowRight size={18} weight="bold" aria-hidden="true" />
              </Link>
            </Magnetic>
          </div>
        </div>
      </div>

      {/* Keyboard and screen reader route to the doors. Hidden until one of them has focus. */}
      <div className="stage__doors" role="group" aria-label={t.a11y.lockerModel}>
        {DOOR_IDS.map((id) => (
          <button key={id} type="button" className="chip" onClick={() => sceneRef.current?.toggleDoor(id)}>
            {fill(t.a11y.toggleDoor, { name: t.a11y.doors[id] })}
          </button>
        ))}
      </div>
    </section>
  )
}
