import { lazy, Suspense, useEffect, useRef } from 'react'
import { useI18n } from '../lib/i18n'
import { Fade, RevealText } from './Reveal'
import { toast } from './Toaster'
import './about.css'

// The sticker wall carries three icons and sits below the fold, so it loads on its own.
const StickerBoard = lazy(() => import('./fx/Stickers').then((m) => ({ default: m.StickerBoard })))

const BOCA = 'Boca Juniors'

/** Right after the hero: the story in his own words, then the facts a recruiter looks for. */
export function About() {
  const { t } = useI18n()
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // A small easter egg: the page turns Boca blue, with gold on top, for a few seconds.
  const onBoca = () => {
    const root = document.documentElement
    root.dataset.boca = 'on'
    toast(t.about.boca)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => delete root.dataset.boca, 6500)
  }

  const [before, after] = t.about.p3.split(BOCA)

  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="wrap about__grid">
        <RevealText as="h2" className="h2 about__title" id="about-title">
          {t.about.title}
        </RevealText>

        <div className="about__text">
          <Fade as="p" className="about__lead">
            {t.about.p1}
          </Fade>
          <div className="about__cols">
            <Fade as="p">{t.about.p2}</Fade>
            <Fade as="p">
              {before}
              <button type="button" className="about__boca" onClick={onBoca}>
                {BOCA}
              </button>
              {after}
            </Fade>
          </div>
        </div>

        <dl className="about__facts">
          {t.about.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>

        <Suspense
          fallback={
            <div className="stickers">
              <p className="stickers__hint">{t.fx.stickersHint}</p>
              <div className="stickers__board" />
            </div>
          }
        >
          <StickerBoard items={t.fx.stickers} iconFacts={t.fx.iconFacts} hint={t.fx.stickersHint} onBoca={onBoca} />
        </Suspense>
      </div>
    </section>
  )
}
