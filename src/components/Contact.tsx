import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowUp, Copy, DownloadSimple, GithubLogo, LinkedinLogo } from '@phosphor-icons/react'
import { SITE } from '../content/site'
import { useI18n } from '../lib/i18n'
import type { Draft } from '../lib/contact'
import { fill, relativeTime, localTime } from '../lib/format'
import { thanksScroll } from '../lib/gaze'
import { ACTIVITY_SNAPSHOT, fetchActivity, type RepoActivity } from '../lib/github'
import { ScrollTrigger, scrollToY } from '../lib/smooth'
import { prefersReducedMotion } from '../lib/motion'
import { ContactForm } from './ContactForm'
import { RevealText } from './Reveal'
import { toast } from './Toaster'
import './contact.css'

// Only decoration, so it loads when the door opens, and if it never arrives the form works the same.
const Squirrel = lazy(() => import('./Squirrel').catch(() => ({ default: () => null })))

function copyEmail(message: string) {
  navigator.clipboard
    ?.writeText(SITE.email)
    .then(() => toast(message))
    .catch(() => undefined)
}

export function Contact() {
  const { t, lang } = useI18n()
  const f = t.contact.form
  const lockerRef = useRef<HTMLDivElement>(null)
  const thanksRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState<Draft | null>(null)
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

  // The form behind the closed door is inert, so the focus moves to what the visitor sees now.
  useEffect(() => {
    if (!sent) return
    thanksRef.current?.focus({ preventScroll: true })
    // On a phone the send button is a screen below the LCD that says it was sent. Going up, the squirrel fits too.
    const locker = lockerRef.current
    if (!locker) return
    const top = (el: Element) => el.getBoundingClientRect().top + window.scrollY
    const thanks = thanksRef.current
    const target = thanksScroll({
      top: top(locker.querySelector('.sq') ?? locker),
      // Measured on the layout: the door is still turning.
      bottom: top(locker) + (thanks ? thanks.offsetTop + thanks.offsetHeight : 0) + 24,
      viewport: window.innerHeight,
      nav: parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0,
    })
    if (window.scrollY > target) scrollToY(target)
  }, [sent])
  const writeAnother = () => {
    setSent(null)
    // After React has taken the form out of inert.
    requestAnimationFrame(() => document.getElementById('contact-name')?.focus())
  }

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

        <div className="locker" id="contact-locker" ref={lockerRef} data-open={open && !sent} onFocus={() => setOpen(true)}>
          <div className="locker__cavity" inert={sent !== null}>
            <ContactForm onSent={setSent}>
              <div className="locker__direct">
                <p className="muted">{f.direct}</p>
                <a className="locker__email" href={`mailto:${SITE.email}`}>
                  {SITE.email}
                </a>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => copyEmail(t.contact.copied)}>
                  <Copy size={16} weight="bold" aria-hidden="true" />
                  {t.contact.copy}
                </button>
              </div>
            </ContactForm>
          </div>
          {open && (
            <Suspense fallback={null}>
              <Squirrel happy={sent !== null} />
            </Suspense>
          )}
          {/* The door is decoration until a message goes out: then it shuts and says so. */}
          <div className="locker__door" aria-hidden={sent ? undefined : true} data-sent={sent !== null}>
            <span className="locker__lcd dot">{sent ? f.sent : f.open}</span>
            <span className="locker__handle" />
            {sent && (
              <div className="locker__thanks" ref={thanksRef} tabIndex={-1} role="group" aria-label={f.sent} aria-describedby="contact-thanks">
                <div id="contact-thanks">
                  <p className="h3">{fill(f.thanks, { name: sent.name })}</p>
                  <p>{fill(f.reply, { email: sent.email })}</p>
                </div>
                <button type="button" className="btn btn--sm" onClick={writeAnother}>
                  {f.again}
                </button>
              </div>
            )}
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
