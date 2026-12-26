import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowRight, Package, Plus, X } from '@phosphor-icons/react'
import { Link } from '../lib/router'
import { useI18n } from '../lib/i18n'
import { useTheme } from '../lib/theme'
import { fill } from '../lib/format'
import { shot } from '../lib/assets'
import { gsap, ScrollTrigger, scrollToY } from '../lib/smooth'
import { canRunScene, clamp, isCoarsePointer, smoothstep, useReducedMotion, whenIdle } from '../lib/motion'
import { latest as latestOf } from '../lib/seen'
import type { DoorId, HotspotId, HotspotPoint, SceneHandle } from '../three/LockerScene'
import { ClipPlayer } from './ClipPlayer'
import { Magnetic } from './Magnetic'
import { RevealText } from './Reveal'
import './stage.css'

const DOOR_IDS: DoorId[] = ['small1', 'small2', 'medium', 'medium2', 'large']
const SPOT_IDS: HotspotId[] = ['esp32', 'lock', 'sensor', 'keypad', 'scanner']
const STEP_COUNT = 6
/** How long the chapter has to stay near before the 3D scene loads, in milliseconds. A jump over it takes less. */
const STAY = 900
/** Near is up to three quarters of a screen below, or on the screen under its top quarter, where only the end of it shows. */
const NEAR = '-25% 0px 75% 0px'
/** The "+" points show on the chapter's opening view and on the Firmware step. */
const spotsShowAt = (T: number) => T < 0.3 || (T >= 4.5 && T <= 5.5)
/** Steps that pop the app's notification, with the copy from the LockIT! landing. */
const NOTIFY_STEPS = ['app', 'mqtt', 'door'] as const
type NotifyStep = (typeof NOTIFY_STEPS)[number]
const isNotifyStep = (id: string): id is NotifyStep => (NOTIFY_STEPS as readonly string[]).includes(id)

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
  const [openSpot, setOpenSpot] = useState<HotspotId | null>(null)
  const [toastDone, setToastDone] = useState<string | null>(null)

  const sectionRef = useRef<HTMLElement>(null)
  const glRef = useRef<HTMLDivElement>(null)
  const nameRef = useRef<HTMLDivElement>(null)
  const flowRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLElement>(null)
  const stepRefs = useRef<(HTMLElement | null)[]>([])
  const sceneRef = useRef<SceneHandle | null>(null)
  const timelineRef = useRef(0)
  const openDoors = useRef(new Set<DoorId>())
  const anchorsRef = useRef<{ y: number; t: number }[]>([])
  const railRefs = useRef<(HTMLLIElement | null)[]>([])
  const spotRefs = useRef(new Map<HotspotId, HTMLDivElement>())
  const spotButtons = useRef(new Map<HotspotId, HTMLButtonElement>())
  const spotShown = useRef(new Map<HotspotId, boolean>())
  const openSpotRef = useRef<HotspotId | null>(null)
  openSpotRef.current = openSpot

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
            // Every frame: move each "+" by writing its transform, never through React state.
            onHotspots: (spots: HotspotPoint[]) => {
              const phase = spotsShowAt(timelineRef.current)
              for (const s of spots) {
                const el = spotRefs.current.get(s.id)
                if (!el) continue
                el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`
                const show = phase && s.visible
                if (spotShown.current.get(s.id) === show) continue
                spotShown.current.set(s.id, show)
                el.dataset.shown = String(show)
                el.inert = !show
                if (!show && openSpotRef.current === s.id) setOpenSpot(null)
              }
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

    // Nothing heavy loads with the page. When the chapter is coming up from below, or on the screen, wait for
    // an idle moment and start. Starting freezes a phone for a second, so it is not for somebody who jumps
    // over the chapter to the projects, or who is already past it.
    let cancelIdle = () => {}
    let dwell = 0
    const io = new IntersectionObserver(
      (entries) => {
        window.clearTimeout(dwell)
        if (!latestOf(entries).isIntersecting) return
        dwell = window.setTimeout(() => {
          io.disconnect()
          cancelIdle = whenIdle(begin)
        }, STAY)
      },
      { rootMargin: NEAR },
    )
    io.observe(section)

    return () => {
      cancelled = true
      window.clearTimeout(dwell)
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

  // Keep an open card inside the screen: it sits under its "+" and slides sideways if it would spill.
  useLayoutEffect(() => {
    if (!openSpot) return
    const card = spotRefs.current.get(openSpot)?.querySelector<HTMLElement>('.stage__card')
    if (!card) return
    card.style.setProperty('--nudge', '0px')
    const r = card.getBoundingClientRect()
    const margin = 12
    const nudge = Math.max(0, margin - r.left) - Math.max(0, r.right - (window.innerWidth - margin))
    card.style.setProperty('--nudge', `${nudge}px`)
  }, [openSpot])

  // One hotspot card at a time. Escape closes it and gives focus back to its "+".
  useEffect(() => {
    if (!openSpot) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      spotButtons.current.get(openSpot)?.focus()
      setOpenSpot(null)
    }
    const onDown = (e: PointerEvent) => {
      if (!spotRefs.current.get(openSpot)?.contains(e.target as Node)) setOpenSpot(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [openSpot])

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

    const compute = () => {
      const vh = window.innerHeight
      const anchors = [{ y: flow.getBoundingClientRect().top + window.scrollY, t: 0 }]
      stepRefs.current.forEach((el, i) => {
        if (!el) return
        const r = el.getBoundingClientRect()
        anchors.push({ y: r.top + window.scrollY + r.height / 2 - vh / 2, t: i + 1 })
      })
      anchorsRef.current = anchors
    }
    const timelineAt = (y: number) => {
      const anchors = anchorsRef.current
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
      // Each chapter tab fills as its step comes in, and is full when the step is centred.
      railRefs.current.forEach((el, i) => el?.style.setProperty('--fill', clamp(T - i, 0, 1).toFixed(3)))
      const idx = T < 0.6 ? -1 : Math.min(STEP_COUNT - 1, Math.round(T) - 1)
      if (idx !== lastStep) {
        lastStep = idx
        setStep(idx)
        // Coming back to a step shows its notification again.
        setToastDone(null)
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

  const goToStep = (i: number) => {
    const anchor = anchorsRef.current.find((a) => a.t === i + 1)
    if (anchor) scrollToY(anchor.y)
  }
  const stepId = step >= 0 ? t.story.steps[step].id : null
  const notice = stepId && isNotifyStep(stepId) ? t.story.notify[stepId] : null

  // Like a phone notification, it slides away after a few seconds so the locker's LCD is visible again.
  useEffect(() => {
    if (!notice || !stepId) return
    const id = window.setTimeout(() => setToastDone(stepId), 5200)
    return () => window.clearTimeout(id)
  }, [notice, stepId])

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
        {step >= 0 && (
          <p
            key={step}
            className="stage__ghost display"
            aria-hidden="true"
            style={{ '--len': t.story.steps[step].title.length } as CSSProperties}
          >
            {t.story.steps[step].title}
          </p>
        )}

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
          {status === 'ready' && (
            <div className="stage__spots">
              {SPOT_IDS.map((id) => {
                const copy = t.story.spots[id]
                const isOpen = openSpot === id
                return (
                  <div
                    key={id}
                    className="stage__spot"
                    data-shown="false"
                    data-open={isOpen || undefined}
                    ref={(el) => {
                      if (el) {
                        spotRefs.current.set(id, el)
                        if (!spotShown.current.get(id)) el.inert = true
                      } else spotRefs.current.delete(id)
                    }}
                  >
                    <button
                      ref={(el) => {
                        if (el) spotButtons.current.set(id, el)
                        else spotButtons.current.delete(id)
                      }}
                      type="button"
                      className="stage__dot"
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? `spot-card-${id}` : undefined}
                      onClick={() => setOpenSpot(isOpen ? null : id)}
                    >
                      <Plus size={14} weight="bold" aria-hidden="true" />
                      <span className="sr-only">{copy.title}</span>
                    </button>
                    {isOpen && (
                      <div className="stage__card" id={`spot-card-${id}`} role="group" aria-label={copy.title}>
                        <p className="stage__card-title">{copy.title}</p>
                        <p className="stage__card-body">{copy.body}</p>
                        <button
                          type="button"
                          className="stage__card-close"
                          onClick={() => {
                            spotButtons.current.get(id)?.focus()
                            setOpenSpot(null)
                          }}
                        >
                          <X size={14} weight="bold" aria-hidden="true" />
                          <span className="sr-only">{t.piece.close}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="stage__notify" aria-live="polite">
          {notice && (
            <div className="stage__toast" key={stepId} data-done={toastDone === stepId || undefined}>
              <span className="stage__toast-icon" aria-hidden="true">
                <Package size={18} weight="bold" />
              </span>
              <div>
                <p className="stage__toast-head">
                  <b>{t.story.notify.from}</b>
                  <span>{t.story.notify.now}</span>
                </p>
                <p className="stage__toast-text">{notice}</p>
              </div>
            </div>
          )}
        </div>

        <i className="stage__bar" ref={barRef} aria-hidden="true" />
        <nav className="stage__rail" aria-label={t.story.rail}>
          <ol>
            {t.story.steps.map((s, i) => (
              <li
                key={s.id}
                data-active={step === i}
                ref={(el) => {
                  railRefs.current[i] = el
                }}
              >
                <button type="button" aria-current={step === i ? 'step' : undefined} onClick={() => goToStep(i)}>
                  <span>{s.title}</span>
                  <i />
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <p className="stage__hint" data-hidden={hintDone || step >= 0 || status !== 'ready'} aria-hidden="true">
          {coarse ? t.story.hintTouch : t.story.hint}
        </p>
        {/* Takes the place of the hint once the steps begin, so the case is one click away all along. */}
        <Link className="btn btn--accent stage__open" to="/work/lockit">
          {t.story.cta}
          <ArrowRight size={18} weight="bold" aria-hidden="true" />
        </Link>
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
              <Link className="btn btn--accent" to="/work/lockit">
                {t.story.cta}
                <ArrowRight size={18} weight="bold" aria-hidden="true" />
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
              <div className="step__card" data-clip={s.id === 'app' || undefined}>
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
                {s.id === 'app' && <ClipPlayer slug="lockit" caption={t.story.clip} />}
              </div>
            </article>
          ))}

          <div className="story__end">
            <Magnetic>
              <Link className="btn btn--accent" to="/work/lockit">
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
