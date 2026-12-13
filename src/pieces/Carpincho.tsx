import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { CARPINCHO } from '../content/pieces'
import { PROJECTS } from '../content/projects'
import { useI18n } from '../lib/i18n'
import { COMMAND_NAMES, createStore, run, type Store } from './logic/carpincho'
import { PieceFrame } from './PieceFrame'
import './carpincho.css'

const CODE = PROJECTS.carpincho.links.find((l) => l.kind === 'code')?.href
const KEEP = 40

interface Line {
  id: number
  cmd: string
  out: string
}
interface Session {
  store: Store
  lines: Line[]
  next: number
}

/** A fresh keyspace with a short exchange already on screen. */
function newSession(): Session {
  const store = createStore()
  const lines = CARPINCHO.opening.map((cmd, id) => ({ id, cmd, out: run(store, cmd) }))
  return { store, lines, next: lines.length }
}

export default function Carpincho() {
  const { pick } = useI18n()
  const inputId = useId()
  const hintId = useId()
  const [session, setSession] = useState(newSession)
  const [draft, setDraft] = useState('')
  const [past, setPast] = useState<string[]>(() => [...CARPINCHO.opening])
  const [cursor, setCursor] = useState<number | null>(null)
  const logRef = useRef<HTMLOListElement>(null)

  // Keep the newest answer in sight inside the console, without moving the page.
  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [session.lines])

  const exec = (raw: string) => {
    const cmd = raw.trim()
    if (!cmd) return
    // The store is mutable, so the command runs once here and never inside a state updater.
    const out = run(session.store, cmd)
    setSession((s) => ({ ...s, lines: [...s.lines, { id: s.next, cmd, out }].slice(-KEEP), next: s.next + 1 }))
    setPast((p) => [...p, cmd].slice(-KEEP))
    setCursor(null)
    setDraft('')
  }

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && past.length > 0) {
      e.preventDefault()
      const i = cursor === null ? past.length - 1 : Math.max(0, cursor - 1)
      setCursor(i)
      setDraft(past[i])
    } else if (e.key === 'ArrowDown' && cursor !== null) {
      e.preventDefault()
      const i = cursor + 1
      if (i >= past.length) {
        setCursor(null)
        setDraft('')
      } else {
        setCursor(i)
        setDraft(past[i])
      }
    }
  }

  return (
    <PieceFrame
      instruction={CARPINCHO.instruction}
      simulation={CODE ? { href: CODE } : undefined}
      onReset={() => {
        setSession(newSession())
        setPast([...CARPINCHO.opening])
        setCursor(null)
        setDraft('')
      }}
    >
      <div className="cli">
        <div className="cli__screen">
          <ol className="cli__log" ref={logRef} aria-live="polite" aria-label={pick(CARPINCHO.output)} tabIndex={0}>
            {session.lines.map((l) => (
              <li key={l.id}>
                <p className="cli__cmd">
                  <span aria-hidden="true">&gt; </span>
                  {l.cmd}
                </p>
                {l.out && (
                  <p className="cli__out" data-error={l.out.startsWith('(error)') || undefined}>
                    {l.out}
                  </p>
                )}
              </li>
            ))}
          </ol>
          <form
            className="cli__form"
            onSubmit={(e) => {
              e.preventDefault()
              exec(draft)
            }}
          >
            <label htmlFor={inputId} className="sr-only">
              {pick(CARPINCHO.label)}
            </label>
            <span className="cli__prompt" aria-hidden="true">
              &gt;
            </span>
            <input
              id={inputId}
              className="cli__input"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value)
                setCursor(null)
              }}
              onKeyDown={onKey}
              aria-describedby={hintId}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
            />
            <button type="submit" className="piece-btn" data-kind="primary">
              {pick(CARPINCHO.run)}
            </button>
          </form>
        </div>

        <div className="cli__side">
          <p className="cli__side-title">{pick(CARPINCHO.examples)}</p>
          <ul className="cli__chips">
            {CARPINCHO.suggestions.map((s) => (
              <li key={s}>
                <button type="button" className="piece-btn cli__chip" onClick={() => exec(s)}>
                  {s}
                </button>
              </li>
            ))}
          </ul>
          <p className="cli__hint" id={hintId}>
            {pick(CARPINCHO.history)}
          </p>
          <p className="cli__hint">
            {pick(CARPINCHO.supported)} <span className="cli__names">{COMMAND_NAMES.join(' ')}</span>
          </p>
        </div>
      </div>
    </PieceFrame>
  )
}
