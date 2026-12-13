import { useState, type CSSProperties } from 'react'
import { CheckCircle, Circle, Trophy, WarningCircle } from '@phosphor-icons/react'
import { SUSI } from '../content/pieces'
import { PROJECTS } from '../content/projects'
import type { L } from '../content/types'
import { useI18n } from '../lib/i18n'
import { PieceFrame } from './PieceFrame'
import './susi.css'

const CODE = PROJECTS.susi.links.find((l) => l.kind === 'code')?.href
const S = SUSI.steps

interface Flow {
  evidence: boolean
  validated: boolean
  promoted: boolean
}
const START: Flow = { evidence: false, validated: false, promoted: false }

interface Step {
  id: string
  title: L
  detail: L
  done: boolean
  role?: L
  action?: { label: L; run: () => void }
  note?: L
}

/**
 * SUSI's demo in one place: the practice is already formalized, its indicator and September
 * measurement are loaded, and the "Medida" level stays shut until the measurement has evidence and
 * a second person validates it, the same rule the backend enforces.
 */
export default function Susi() {
  const { pick } = useI18n()
  const [flow, setFlow] = useState<Flow>(START)
  const [message, setMessage] = useState<{ kind: 'error' | 'ok'; text: L; n: number } | null>(null)

  const promote = () => {
    if (flow.promoted) return
    const n = (message?.n ?? 0) + 1
    if (!(flow.evidence && flow.validated)) {
      setMessage({ kind: 'error', text: SUSI.error, n })
      return
    }
    setFlow({ ...flow, promoted: true })
    setMessage({ kind: 'ok', text: SUSI.promoted, n })
  }

  const steps: Step[] = [
    { id: 'practice', title: S.practice, detail: SUSI.practice, done: true },
    { id: 'indicator', title: S.indicator, detail: S.indicatorDone, done: true, role: SUSI.owner },
    { id: 'measurement', title: S.measurement, detail: S.measurementDone, done: true, role: SUSI.owner },
    {
      id: 'evidence',
      title: S.evidence,
      detail: flow.evidence ? S.evidenceDone : S.evidenceMissing,
      done: flow.evidence,
      role: SUSI.owner,
      action: flow.evidence ? undefined : { label: S.addEvidence, run: () => setFlow({ ...flow, evidence: true }) },
    },
    {
      id: 'validation',
      title: S.validation,
      detail: flow.validated ? S.validationDone : flow.evidence ? S.validationQueued : S.validationWaiting,
      done: flow.validated,
      role: SUSI.validator,
      action:
        flow.evidence && !flow.validated
          ? { label: S.validate, run: () => setFlow({ ...flow, validated: true }) }
          : undefined,
      note: S.separation,
    },
    {
      id: 'dashboard',
      title: S.dashboard,
      detail: flow.promoted ? S.dashboardDone : S.dashboardWaiting,
      done: flow.promoted,
    },
  ]

  const level = flow.promoted ? 2 : 1
  const funnel = flow.promoted ? SUSI.funnel.after : SUSI.funnel.before
  const max = Math.max(...SUSI.funnel.before, ...SUSI.funnel.after)

  return (
    <PieceFrame
      instruction={SUSI.instruction}
      simulation={CODE ? { href: CODE } : undefined}
      onReset={() => {
        setFlow(START)
        setMessage(null)
      }}
    >
      <div className="susi">
        <div className="susi__card">
          <p className="susi__tag">{pick(SUSI.illustrative)}</p>
          <p className="susi__name">{pick(SUSI.practice)}</p>
          <p className="susi__meta">{pick(SUSI.practiceMeta)}</p>

          <p className="susi__label">{pick(SUSI.maturity)}</p>
          <ol className="susi__levels">
            {SUSI.levels.map((name, i) => (
              <li
                key={name.en}
                data-state={i < level ? 'past' : i === level ? 'now' : 'next'}
                aria-current={i === level ? 'step' : undefined}
              >
                {pick(name)}
              </li>
            ))}
          </ol>

          <div className="susi__promote">
            <button type="button" className="piece-btn" data-kind="primary" onClick={promote} disabled={flow.promoted}>
              {pick(SUSI.promote)}
            </button>
            <p className="susi__rule">{pick(SUSI.rule)}</p>
          </div>
          <div aria-live="polite">
            {message && (
              <p key={message.n} className="susi__msg" data-kind={message.kind}>
                {message.kind === 'error' ? (
                  <WarningCircle size={20} weight="bold" aria-hidden="true" />
                ) : (
                  <CheckCircle size={20} weight="bold" aria-hidden="true" />
                )}
                <span>{pick(message.text)}</span>
              </p>
            )}
          </div>
        </div>

        <ol className="susi__chain">
          {steps.map((s) => (
            <li key={s.id} data-done={s.done}>
              {s.done ? (
                <CheckCircle className="susi__icon" size={22} weight="fill" aria-hidden="true" />
              ) : (
                <Circle className="susi__icon" size={22} weight="regular" aria-hidden="true" />
              )}
              <div className="susi__step">
                <p className="susi__step-title">
                  {pick(s.title)}
                  {s.role && <span className="susi__role">{pick(s.role)}</span>}
                </p>
                <p className="susi__step-detail">{pick(s.detail)}</p>
                {s.note && <p className="susi__note">{pick(s.note)}</p>}
              </div>
              {s.action && (
                <button type="button" className="piece-btn susi__act" onClick={s.action.run}>
                  {pick(s.action.label)}
                </button>
              )}
            </li>
          ))}
        </ol>

        <div className="susi__board">
          <p className="susi__label">{pick(SUSI.dashboardTitle)}</p>
          <dl className="susi__funnel">
            {SUSI.levels.map((name, i) => (
              <div key={name.en} data-mine={(flow.promoted ? i === 2 : i === 1) || undefined}>
                <dt>{pick(name)}</dt>
                <dd>
                  <span className="susi__bar" style={{ '--v': funnel[i] / max } as CSSProperties} aria-hidden="true" />
                  <span className="susi__count">{funnel[i]}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="susi__award">
            <Trophy size={20} weight="fill" aria-hidden="true" />
            {pick(SUSI.award)}
          </p>
        </div>
      </div>
    </PieceFrame>
  )
}
