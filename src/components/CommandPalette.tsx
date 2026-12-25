import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { Compass, Folder, Lightning, MagnifyingGlass } from '@phosphor-icons/react'
import { PROJECT_LIST } from '../content/projects'
import { SITE } from '../content/site'
import { useI18n } from '../lib/i18n'
import { useRouter, withLang } from '../lib/router'
import { useTheme } from '../lib/theme'
import { pauseScroll } from '../lib/smooth'
import { toast } from './Toaster'
import './palette.css'

interface PaletteValue {
  open: () => void
}

const PaletteContext = createContext<PaletteValue | null>(null)

export function usePalette(): PaletteValue {
  const ctx = useContext(PaletteContext)
  if (!ctx) throw new Error('usePalette must be used inside <PaletteProvider>')
  return ctx
}

type Group = 'go' | 'projects' | 'actions'

interface Item {
  id: string
  group: Group
  label: string
  hint?: string
  keywords?: string
  run: () => void
}

const GROUP_ICON = { go: Compass, projects: Folder, actions: Lightning } as const

export function PaletteProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false)
  const open = useCallback(() => setOpen(true), [])
  const close = useCallback(() => setOpen(false), [])
  const value = useMemo(() => ({ open }), [open])

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing = !!target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((v) => !v)
      } else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <PaletteContext.Provider value={value}>
      {children}
      {isOpen && createPortal(<Palette onClose={close} />, document.body)}
    </PaletteContext.Provider>
  )
}

function Palette({ onClose }: { onClose: () => void }) {
  const { t, lang, setLang } = useI18n()
  const { navigate } = useRouter()
  const { theme, toggle } = useTheme()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const items = useMemo<Item[]>(() => {
    const go = (hash?: string) => () => {
      navigate(withLang('/', lang) + (hash ? `#${hash}` : ''))
    }
    const sec = t.palette.sections
    const list: Item[] = [
      { id: 'go-top', group: 'go', label: sec.top, run: go() },
      { id: 'go-about', group: 'go', label: sec.about, keywords: 'bio sobre mi', run: go('about') },
      { id: 'go-lockit', group: 'go', label: sec.lockit, keywords: 'lockit locker 3d capstone proyecto final', run: go('lockit') },
      { id: 'go-work', group: 'go', label: sec.work, keywords: 'projects portfolio proyectos', run: go('work') },
      { id: 'go-record', group: 'go', label: sec.record, keywords: 'awards huawei papers premios', run: go('record') },
      { id: 'go-toolbox', group: 'go', label: sec.toolbox, keywords: 'stack skills tools', run: go('toolbox') },
      { id: 'go-contact', group: 'go', label: sec.contact, keywords: 'email hire', run: go('contact') },
    ]
    for (const p of PROJECT_LIST) {
      list.push({
        id: `p-${p.slug}`,
        group: 'projects',
        label: p.title[lang],
        hint: p.period[lang],
        keywords: `${p.title.en} ${p.title.es} ${p.stack.join(' ')} ${p.tagline[lang]}`,
        run: () => navigate(withLang(`/work/${p.slug}`, lang)),
      })
    }
    const a = t.palette.actions
    list.push(
      {
        id: 'a-copy',
        group: 'actions',
        label: a.copyEmail,
        hint: SITE.email,
        keywords: 'mail contact',
        run: () => {
          navigator.clipboard
            ?.writeText(SITE.email)
            .then(() => toast(t.contact.copied))
            .catch(() => undefined)
        },
      },
      { id: 'a-cv-en', group: 'actions', label: a.cvEn, keywords: 'resume pdf', run: () => window.open(SITE.cv.en, '_blank', 'noopener') },
      { id: 'a-cv-es', group: 'actions', label: a.cvEs, keywords: 'curriculum pdf', run: () => window.open(SITE.cv.es, '_blank', 'noopener') },
      { id: 'a-gh', group: 'actions', label: a.github, hint: SITE.githubUser, run: () => window.open(SITE.github, '_blank', 'noopener') },
      { id: 'a-li', group: 'actions', label: a.linkedin, run: () => window.open(SITE.linkedin, '_blank', 'noopener') },
      {
        id: 'a-theme',
        group: 'actions',
        label: theme === 'dark' ? a.toLight : a.toDark,
        keywords: 'dark light theme tema',
        run: () => toggle(),
      },
      {
        id: 'a-lang',
        group: 'actions',
        label: lang === 'en' ? a.toSpanish : a.toEnglish,
        keywords: 'language idioma spanish english',
        run: () => setLang(lang === 'en' ? 'es' : 'en'),
      },
    )
    return list
  }, [t, lang, navigate, theme, toggle, setLang])

  const results = useMemo(() => {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
    if (!tokens.length) return items
    return items
      .filter((it) => {
        const hay = `${it.label} ${it.keywords ?? ''} ${it.hint ?? ''}`.toLowerCase()
        return tokens.every((tk) => hay.includes(tk))
      })
      .sort((a, b) => Number(b.label.toLowerCase().startsWith(tokens[0])) - Number(a.label.toLowerCase().startsWith(tokens[0])))
  }, [items, query])

  const clampedActive = Math.min(active, Math.max(0, results.length - 1))

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    pauseScroll(true)
    inputRef.current?.focus()
    return () => {
      pauseScroll(false)
      previous?.focus?.()
    }
  }, [])

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [clampedActive, results])

  const run = (item: Item | undefined) => {
    if (!item) return
    onClose()
    // Let the dialog unmount (and release the scroll lock) before navigating.
    window.setTimeout(item.run, 30)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(results.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Home') {
      e.preventDefault()
      setActive(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setActive(results.length - 1)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      run(results[clampedActive])
    }
  }

  const groups: Group[] = ['go', 'projects', 'actions']
  let index = -1

  return (
    <div className="palette" role="dialog" aria-modal="true" aria-label={t.nav.search} onKeyDown={onKeyDown}>
      <div className="palette__scrim" onClick={onClose} aria-hidden="true" />
      <div className="palette__panel">
        <div className="palette__field">
          <MagnifyingGlass size={20} aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            placeholder={t.palette.placeholder}
            aria-label={t.palette.placeholder}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results[clampedActive] ? `pal-${results[clampedActive].id}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="kbd">Esc</kbd>
        </div>
        <ul id="palette-list" className="palette__list" role="listbox" ref={listRef}>
          {results.length === 0 && <li className="palette__empty">{t.palette.empty}</li>}
          {groups.map((g) => {
            const inGroup = results.filter((r) => r.group === g)
            if (!inGroup.length) return null
            const Icon = GROUP_ICON[g]
            return (
              <li key={g} role="presentation">
                <p className="palette__group">{t.palette.groups[g]}</p>
                <ul role="presentation">
                  {inGroup.map((item) => {
                    index = results.indexOf(item)
                    const selected = index === clampedActive
                    return (
                      <li
                        key={item.id}
                        id={`pal-${item.id}`}
                        role="option"
                        aria-selected={selected}
                        className="palette__item"
                        data-active={selected}
                        onMouseMove={() => setActive(results.indexOf(item))}
                        onClick={() => run(item)}
                      >
                        <Icon size={18} aria-hidden="true" />
                        <span className="palette__label">{item.label}</span>
                        {item.hint && <span className="palette__hint">{item.hint}</span>}
                      </li>
                    )
                  })}
                </ul>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
