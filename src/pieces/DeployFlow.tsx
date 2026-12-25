import { useEffect, useRef, useState } from 'react'
import { CheckCircle, Circle, CircleNotch, PaperPlaneTilt, XCircle } from '@phosphor-icons/react'
import { DEPLOYFLOW as C } from '../content/pieces'
import { PROJECTS } from '../content/projects'
import { fill } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { create, queueDepth, scale, submit, tick, type Flow, type Request } from './logic/deployflow'
import { PieceFrame } from './PieceFrame'
import './deployflow.css'

const CODE = PROJECTS.deployflow.links.find((l) => l.kind === 'code')?.href
/** One simulated second per tick, a little faster than real time so a burst clears while watching. */
const TICK_MS = 450
const BURST = 8
const DEMO: Request = { project: 'shop-frontend', stages: ['build', 'test', 'deploy'], stageSeconds: 2, failAt: null }

const StageIcon = { pending: Circle, running: CircleNotch, succeeded: CheckCircle, failed: XCircle }

export default function DeployFlow() {
  const { pick } = useI18n()
  const [flow, setFlowState] = useState<Flow>(() => create(1))
  // Clicks can land faster than renders, so every change starts from the latest flow, not the rendered one.
  const latest = useRef(flow)
  const setFlow = (next: Flow | ((f: Flow) => Flow)) => {
    latest.current = typeof next === 'function' ? next(latest.current) : next
    setFlowState(latest.current)
  }
  // What the API said, not the sentence: the sentence follows the language of the page.
  const [answer, setAnswer] = useState<{ code: 202; id: number | null } | { code: 422; fields: string } | null>(null)

  // The clock only runs while there is work, so an idle piece costs nothing.
  const busy = flow.jobs.some((j) => j.status === 'queued' || j.status === 'running')
  useEffect(() => {
    if (!busy) return
    const id = window.setInterval(() => setFlow((f) => tick(f)), TICK_MS)
    return () => window.clearInterval(id)
  }, [busy])

  const send = (r: Request, times = 1) => {
    let f = latest.current
    let last: ReturnType<typeof submit> | null = null
    for (let i = 0; i < times; i++) {
      last = submit(f, r)
      f = last.flow
    }
    if (!last) return
    // The API answers at once; free workers pick the job up on the next tick.
    setFlow(f)
    setAnswer(last.code === 202 ? { code: 202, id: last.id } : { code: 422, fields: last.errors.join(', ') })
  }

  const reset = () => {
    setFlow(create(1))
    setAnswer(null)
  }

  const depth = queueDepth(flow)
  const jobs = [...flow.jobs].reverse().slice(0, 6)

  return (
    <PieceFrame instruction={C.instruction} simulation={CODE ? { href: CODE } : undefined} onReset={reset}>
      <div className="dfl">
        <div className="dfl__controls">
          <div className="dfl__sends">
            <button type="button" className="piece-btn" data-kind="primary" onClick={() => send(DEMO)}>
              <PaperPlaneTilt size={18} weight="bold" aria-hidden="true" />
              {pick(C.send)}
            </button>
            <button type="button" className="piece-btn" onClick={() => send({ ...DEMO, failAt: 'test' })}>
              {pick(C.fail)}
            </button>
            <button type="button" className="piece-btn" onClick={() => send(DEMO, BURST)}>
              {fill(pick(C.burst), { n: BURST })}
            </button>
            <button type="button" className="piece-btn" onClick={() => send({ ...DEMO, project: 'Shop Frontend', stageSeconds: 45 })}>
              {pick(C.invalid)}
            </button>
          </div>

          <div className="dfl__gauges">
            <fieldset className="dfl__workers">
              <legend>{pick(C.workers)}</legend>
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  className="dfl__w"
                  aria-pressed={flow.workers === n}
                  onClick={() => setFlow((f) => scale(f, n))}
                >
                  {n}
                </button>
              ))}
            </fieldset>
            <p className="dfl__depth">
              <span>{pick(C.queue)}</span>
              <span className="dot">{depth}</span>
            </p>
          </div>

          <ol className="dfl__path" aria-label={pick(C.services)}>
            {C.path.map((s) => (
              <li key={s.en}>{pick(s)}</li>
            ))}
          </ol>

          <p className="dfl__answer" data-code={answer?.code} role="status">
            {answer ? (
              <>
                <span className="dot">{answer.code}</span>{' '}
                {answer.code === 202 ? fill(pick(C.accepted), { id: answer.id ?? '' }) : fill(pick(C.rejected), { fields: answer.fields })}
              </>
            ) : (
              pick(C.empty)
            )}
          </p>
        </div>

        <ol className="dfl__jobs">
          {jobs.map((j) => (
            <li key={j.id} data-status={j.status}>
              <div className="dfl__job-top">
                <span className="dfl__id dot">#{j.id}</span>
                <span className="dfl__status">{pick(C.status[j.status])}</span>
                {j.worker !== null && <span className="dfl__by">{fill(pick(C.worker), { n: j.worker })}</span>}
              </div>
              <ol className="dfl__stages">
                {j.stages.map((s) => {
                  const Icon = StageIcon[s.state]
                  return (
                    <li key={s.name} data-state={s.state}>
                      <Icon size={16} weight={s.state === 'pending' ? 'regular' : 'bold'} aria-hidden="true" />
                      {s.name}
                    </li>
                  )
                })}
              </ol>
            </li>
          ))}
        </ol>
      </div>
    </PieceFrame>
  )
}
