import { Logo } from './Logo'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { List, MagnifyingGlass, Moon, Sun, X } from '@phosphor-icons/react'
import { Link, useRouter } from '../lib/router'
import { useI18n } from '../lib/i18n'
import { useTheme } from '../lib/theme'
import { pauseScroll } from '../lib/smooth'
import { latest } from '../lib/seen'
import { usePalette } from './CommandPalette'
import { Scramble } from './fx/Fx'
import './nav.css'

const LINKS = ['about', 'lockit', 'work', 'record', 'contact'] as const
type LinkId = (typeof LINKS)[number]

/** Which section is under the middle of the viewport. Uses IntersectionObserver, not scroll events. */
function useActiveSection(enabled: boolean): LinkId | null {
  const [active, setActive] = useState<LinkId | null>(null)

  useEffect(() => {
    if (!enabled) {
      setActive(null)
      return
    }
    const ids = ['top', ...LINKS]
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          setActive((LINKS as readonly string[]).includes(e.target.id) ? (e.target.id as LinkId) : null)
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [enabled])

  return active
}

export function Nav() {
  const { t, lang, setLang } = useI18n()
  const { theme, toggle } = useTheme()
  const { route } = useRouter()
  const palette = usePalette()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const sentinel = useRef<HTMLDivElement>(null)
  const active = useActiveSection(route.name === 'home')
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver((entries) => setScrolled(!latest(entries).isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    pauseScroll(true)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      pauseScroll(false)
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  // A link to a section of this same page does not change the route, so the menu closes on the tap itself.
  // Scrolling is given back at once: the jump to the section starts before React runs the effect above.
  const closeMenu = () => {
    setMenuOpen(false)
    pauseScroll(false)
  }

  // Close the menu whenever the page changes.
  useEffect(() => setMenuOpen(false), [route])

  const onTheme = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
  }

  const labels: Record<LinkId, string> = {
    about: t.nav.about,
    lockit: t.nav.lockit,
    work: t.nav.work,
    record: t.nav.record,
    contact: t.nav.contact,
  }

  return (
    <>
      <div ref={sentinel} className="nav__sentinel" aria-hidden="true" />
      <header className="nav" data-scrolled={scrolled || menuOpen}>
        <div className="nav__inner">
          <Link to="/" className="nav__brand" aria-label={t.a11y.home}>
            <Logo variant="full" size={30} className="nav__mark" tile={false} />
            <span className="nav__name">Maximiliano Cocito</span>
          </Link>

          <nav className="nav__links" aria-label={t.a11y.mainNav}>
            {LINKS.map((id) => (
              <Link key={id} to="/" hash={id} className="nav__link" aria-current={active === id ? 'true' : undefined}>
                <Scramble text={labels[id]} />
              </Link>
            ))}
          </nav>

          <div className="nav__tools">
            <span className="nav__status">
              <i className="nav__dot" aria-hidden="true" />
              {t.nav.available}
            </span>
            <button type="button" className="nav__search" onClick={palette.open}>
              <MagnifyingGlass size={18} aria-hidden="true" />
              <span className="nav__search-label">{t.nav.search}</span>
              <kbd className="kbd">{isMac ? '⌘ K' : 'Ctrl K'}</kbd>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setLang(lang === 'en' ? 'es' : 'en')}
              lang={lang === 'en' ? 'es' : 'en'}
            >
              <span className="icon-btn__text" aria-hidden="true">
                {lang === 'en' ? 'ES' : 'EN'}
              </span>
              <span className="sr-only">{t.a11y.switchLang}</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={onTheme}
              aria-label={theme === 'dark' ? t.a11y.themeToLight : t.a11y.themeToDark}
            >
              {theme === 'dark' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
            </button>
            <button
              type="button"
              className="icon-btn nav__burger"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? t.a11y.closeMenu : t.a11y.openMenu}
            >
              {menuOpen ? <X size={22} aria-hidden="true" /> : <List size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-menu" className="menu" data-open={menuOpen} hidden={!menuOpen}>
        <nav aria-label={t.a11y.mainNav} className="menu__nav">
          {LINKS.map((id) => (
            <Link key={id} to="/" hash={id} className="menu__link" onClick={closeMenu}>
              {labels[id]}
            </Link>
          ))}
          <button
            type="button"
            className="menu__link menu__link--button"
            onClick={() => {
              setMenuOpen(false)
              palette.open()
            }}
          >
            {t.nav.search}
          </button>
        </nav>
        <p className="menu__status">
          <i className="nav__dot" aria-hidden="true" />
          {t.nav.available}
        </p>
      </div>
    </>
  )
}
