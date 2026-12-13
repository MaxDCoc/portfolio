import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, DownloadSimple } from '@phosphor-icons/react'
import { Link } from '../lib/router'
import { useI18n } from '../lib/i18n'
import { localTime } from '../lib/format'
import { shot } from '../lib/assets'
import { SITE } from '../content/site'
import { Magnetic } from './Magnetic'
import { Letters, SpinBadge, useProximityType } from './fx/Fx'
import './hero.css'

/**
 * The first screen is about the person: the name, what he builds, a face and one hard proof.
 * The portrait stands on an orange locker door, a quiet nod to the LockIT! chapter further down.
 */
export function Hero() {
  const { t, lang } = useI18n()
  const portrait = shot('portrait')
  const [now, setNow] = useState(() => new Date())
  const nameRef = useRef<HTMLHeadingElement>(null)
  useProximityType(nameRef)

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <header className="hero" id="top">
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <p className="hero__role">{t.hero.role}</p>
          <h1 className="hero__name display" ref={nameRef} aria-label="Maximiliano Cocito">
            <span>
              <Letters word="Maximiliano" />
            </span>{' '}
            <span>
              <Letters word="Cocito" />
            </span>
          </h1>
          <p className="hero__lead">{t.hero.lead}</p>
          <div className="hero__cta">
            <Magnetic>
              <Link className="btn" to="/" hash="lockit">
                {t.hero.primary}
                <ArrowRight size={18} weight="bold" aria-hidden="true" />
              </Link>
            </Magnetic>
            <Magnetic>
              <a className="btn btn--ghost" href={SITE.cv[lang]} download>
                {t.hero.secondary}
                <DownloadSimple size={18} weight="bold" aria-hidden="true" />
              </a>
            </Magnetic>
          </div>
          <Link className="hero__proof" to="/" hash="record">
            <span className="hero__proof-value dot">{t.hero.proofValue}</span>
            <span className="hero__proof-text">{t.hero.proof}</span>
            <ArrowDown size={18} weight="bold" aria-hidden="true" />
          </Link>
        </div>

        <figure className="hero__visual">
          <div className="hero__door" aria-hidden="true">
            <i className="hero__handle" />
          </div>
          <SpinBadge label={t.nav.contact} text={t.fx.badge} />
          {portrait && (
            <img
              className="hero__portrait"
              src={portrait.src}
              srcSet={portrait.srcSet}
              sizes="(min-width: 900px) 35rem, 90vw"
              width={1024}
              height={1024}
              alt={t.hero.photoAlt}
              fetchPriority="high"
              decoding="async"
            />
          )}
          {/* Two lines, like the 16x2 display on the real locker. */}
          <figcaption className="hero__plate">
            <span>{t.hero.based}</span>
            <span>
              {localTime(lang, SITE.timeZone, now)} {SITE.gmt}
            </span>
          </figcaption>
        </figure>
      </div>
    </header>
  )
}
