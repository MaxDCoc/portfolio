import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Copy, DownloadSimple, GithubLogo, LinkedinLogo } from '@phosphor-icons/react'
import { SITE } from '../content/site'
import { useI18n } from '../lib/i18n'
import { relativeTime, localTime } from '../lib/format'
import { ACTIVITY_SNAPSHOT, fetchActivity, type RepoActivity } from '../lib/github'
import { ScrollTrigger, scrollToY } from '../lib/smooth'
import { prefersReducedMotion } from '../lib/motion'
import { Magnetic } from './Magnetic'
import { RevealText } from './Reveal'
import { toast } from './Toaster'
import { Wordmark } from './fx/Fx'
import './contact.css'

function copyEmail(message: string) {
  navigator.clipboard
    ?.writeText(SITE.email)
    .then(() => toast(message))
    .catch(() => undefined)
}

export function Contact() {
  const { t, lang } = useI18n()
  const lockerRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [repos, setRepos] = useState<RepoActivity[]>(ACTIVITY_SNAPSHOT)
  const [now, setNow] = useState(() => new Date())

  // The locker door swings open the first time the section scrolls into view.
  useEffect(() => {
    if (prefersReducedMotion()) {
      setOpen(true)
      return
    }
    const el = lockerRef.current
    if (!el) return
    const st = ScrollTrigger.create({ trigger: el, start: 'top 72%', once: true, onEnter: () => setOpen(true) })
    return () => st.kill()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetchActivity(controller.signal).then(setRepos)
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <section className="section contact" id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <RevealText as="h2" className="h2 contact__title" id="contact-title">
          {t.contact.title}
        </RevealText>
        <p className="lead">{t.contact.lead}</p>

        <div className="locker" ref={lockerRef} data-open={open}>
          <div className="locker__cavity">
            <a className="locker__email" href={`mailto:${SITE.email}`}>
              {SITE.email}
            </a>
            <Magnetic>
              <button type="button" className="btn btn--ghost" onClick={() => copyEmail(t.contact.copied)}>
                <Copy size={18} weight="bold" aria-hidden="true" />
                {t.contact.copy}
              </button>
            </Magnetic>
          </div>
          <div className="locker__door" aria-hidden="true">
            <span className="locker__lcd dot">{lang === 'en' ? 'OPEN' : 'ABIERTO'}</span>
            <span className="locker__handle" />
          </div>
        </div>

        <div className="contact__cols">
          <div>
            <h3 className="contact__label">{t.contact.elsewhere}</h3>
            <ul className="contact__links">
              <li>
                <a className="link-arrow" href={SITE.linkedin} target="_blank" rel="noopener noreferrer">
                  <LinkedinLogo size={22} aria-hidden="true" />
                  LinkedIn
                  <span className="sr-only"> ({t.a11y.external})</span>
                </a>
              </li>
              <li>
                <a className="link-arrow" href={SITE.github} target="_blank" rel="noopener noreferrer">
                  <GithubLogo size={22} aria-hidden="true" />
                  GitHub
                  <span className="sr-only"> ({t.a11y.external})</span>
                </a>
              </li>
              <li>
                <a className="link-arrow" href={SITE.cv.en} download>
                  <DownloadSimple size={22} aria-hidden="true" />
                  {t.contact.cv}, {t.contact.cvEn}
                </a>
              </li>
              <li>
                <a className="link-arrow" href={SITE.cv.es} download>
                  <DownloadSimple size={22} aria-hidden="true" />
                  {t.contact.cv}, {t.contact.cvEs}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="contact__label">{t.contact.localTime}</h3>
            <p className="contact__clock dot">
              {localTime(lang, SITE.timeZone, now)}
              <span className="contact__gmt"> {SITE.gmt}</span>
            </p>
          </div>

          <div>
            <h3 className="contact__label">{t.contact.activity}</h3>
            {repos.length === 0 ? (
              <p className="muted">{t.contact.activityEmpty}</p>
            ) : (
              <ul className="contact__repos">
                {repos.map((r) => (
                  <li key={r.name}>
                    <a href={r.url} target="_blank" rel="noopener noreferrer">
                      {r.name}
                      <span className="sr-only"> ({t.a11y.external})</span>
                    </a>
                    <time dateTime={r.pushedAt}>{relativeTime(r.pushedAt, lang)}</time>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="footer">
      <Wordmark word="COCITO" />
      <div className="wrap footer__inner">
        <p>{t.footer.rights}</p>
        <p className="muted">{t.footer.built}</p>
        <button type="button" className="link-arrow" onClick={() => scrollToY(0)}>
          {t.footer.top}
          <ArrowUp size={18} weight="bold" aria-hidden="true" />
        </button>
      </div>
    </footer>
  )
}
