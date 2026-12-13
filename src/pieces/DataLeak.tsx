import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { CheckCircle, Prohibit, XCircle } from '@phosphor-icons/react'
import { DATALEAK } from '../content/pieces'
import { fill } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { PieceFrame } from './PieceFrame'
import './dataleak.css'

const QUESTIONS = DATALEAK.questions

/**
 * DataLeak in three parts: the medallion pipeline, three of the eighteen reference questions with
 * what the assistant actually returned, and how its score moved across versions.
 */
export default function DataLeak() {
  const { lang, pick } = useI18n()
  const base = useId()
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const q = QUESTIONS[active]

  const go = (i: number) => {
    const next = (i + QUESTIONS.length) % QUESTIONS.length
    setActive(next)
    tabs.current[next]?.focus()
  }
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const moves: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: QUESTIONS.length - 1,
    }
    if (e.key in moves) {
      e.preventDefault()
      go(moves[e.key])
    }
  }

  return (
    <PieceFrame instruction={DATALEAK.instruction}>
      <div className="dl">
        <div className="dl__pipe">
          <ol className="dl__layers">
            {DATALEAK.layers.map((layer, i) => (
              <li key={layer.name.en} className="dl__layer-wrap">
                {i > 0 && (
                  <span className="dl__conn" aria-hidden="true">
                    <span />
                  </span>
                )}
                <div className="dl__layer" data-tier={i}>
                  <p className="dl__layer-name">{pick(layer.name)}</p>
                  <p className="dl__layer-note">{pick(layer.note)}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="dl__tables">
            <CheckCircle size={18} weight="fill" aria-hidden="true" />
            {pick(DATALEAK.tables)}
          </p>
        </div>

        <div className="dl__ask">
          <div className="dl__tabs" role="tablist" aria-label={pick(DATALEAK.questionsLabel)}>
            {QUESTIONS.map((item, i) => (
              <button
                key={item.id}
                ref={(el) => {
                  tabs.current[i] = el
                }}
                type="button"
                role="tab"
                id={`${base}-tab-${i}`}
                aria-selected={i === active}
                aria-controls={`${base}-panel`}
                tabIndex={i === active ? 0 : -1}
                className="dl__tab"
                onClick={() => setActive(i)}
                onKeyDown={onKey}
              >
                {item.id}
              </button>
            ))}
          </div>

          <div className="dl__panel" role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${active}`}>
            <p className="dl__question">{pick(q.question)}</p>

            {'abstention' in q ? (
              <div className="dl__abstain">
                <p className="dl__answer-label">
                  <Prohibit size={18} weight="bold" aria-hidden="true" />
                  {pick(DATALEAK.abstained)}
                </p>
                <p className="dl__abstain-text">{pick(q.abstention)}</p>
              </div>
            ) : (
              <div className="dl__answer">
                <table className="dl__table">
                  <caption className="dl__answer-label">{pick(DATALEAK.answer)}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{pick(DATALEAK.city)}</th>
                      {q.columns.map((c) => (
                        <th key={c.en} scope="col">
                          {pick(c)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {q.rows.map((row) => (
                      <tr key={row.city}>
                        <th scope="row">{row.city}</th>
                        {row.values.map((v, i) => (
                          <td key={i}>{pick(v)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <figure className="dl__sql-wrap">
                  <figcaption className="dl__answer-label">{pick(DATALEAK.sql)}</figcaption>
                  <pre className="dl__sql" tabIndex={0} aria-label={pick(DATALEAK.sql)}>
                    <code>{q.sql}</code>
                  </pre>
                </figure>
              </div>
            )}

            <div className="dl__versions">
              <p className="dl__answer-label">{pick(DATALEAK.byVersion)}</p>
              <ul>
                {q.versions.map((ok, i) => (
                  <li key={i} data-ok={ok}>
                    {ok ? (
                      <CheckCircle size={18} weight="fill" aria-hidden="true" />
                    ) : (
                      <XCircle size={18} weight="fill" aria-hidden="true" />
                    )}
                    {fill(pick(DATALEAK.version), { n: i + 1 })}
                    <span className="sr-only">: {pick(ok ? DATALEAK.correct : DATALEAK.wrong)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="dl__score">
          <p className="dl__answer-label">{pick(DATALEAK.scoreTitle)}</p>
          <ol className="dl__scores">
            {DATALEAK.scores.map((n, i) => (
              <li key={i} data-best={n === Math.max(...DATALEAK.scores) || undefined}>
                <span className="dl__score-name">
                  {fill(pick(DATALEAK.version), { n: i + 1 })}
                  <span className="sr-only">: </span>
                </span>
                <span className="dl__score-num">
                  {n}
                  <span className="dl__score-of">/{DATALEAK.total}</span>
                </span>
                <span className="dl__score-bar" style={{ '--v': n / DATALEAK.total } as CSSProperties} aria-hidden="true" />
              </li>
            ))}
          </ol>
          <p className="dl__p17">{pick(DATALEAK.p17)}</p>
          {lang === 'en' && <p className="dl__translated">{pick(DATALEAK.translated)}</p>}
        </div>
      </div>
    </PieceFrame>
  )
}
