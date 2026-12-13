import { useEffect, useRef, useState } from 'react'
import { CheckCircle, Circle, CircleNotch, Gavel, GitCommit } from '@phosphor-icons/react'
import { AUCTIONS } from '../content/pieces'
import { PROJECTS } from '../content/projects'
import { fill } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { bid, open, tick, type Auction, type AuctionEvent } from './logic/auction'
import { PieceFrame } from './PieceFrame'
import './auctions.css'

const CODE = PROJECTS.auctions.links.find((l) => l.kind === 'code')?.href
const DURATION = 20_000
const START = 100
const STEP_MS = 900

const money = (n: number) => `$${n}`
const clock = (ms: number) => `00:${String(Math.ceil(ms / 1000)).padStart(2, '0')}`

export default function Auctions() {
  const { pick } = useI18n()
  // The lot waits at its start price; the first bid opens it and starts the clock, so a visitor who
  // scrolls down slowly never finds it already closed.
  const [auction, setAuction] = useState<Auction | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [stage, setStage] = useState(-1)
  const otherBid = useRef(false)
  const otherTimer = useRef<number | undefined>(undefined)

  // The clock ticks until the auction closes itself, as the expiring Redis key does on the real platform.
  const live = auction !== null && !auction.closed
  useEffect(() => {
    if (!live) return
    const id = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      setAuction((a) => (a ? tick(a, t) : a))
    }, 250)
    return () => window.clearInterval(id)
  }, [live])

  // The pipeline lights one step at a time after a push.
  useEffect(() => {
    if (stage < 0 || stage >= AUCTIONS.steps.length) return
    const id = window.setTimeout(() => setStage((s) => s + 1), STEP_MS)
    return () => window.clearTimeout(id)
  }, [stage])

  useEffect(() => () => window.clearTimeout(otherTimer.current), [])

  const who = (w: string | null) => (w === 'you' ? pick(AUCTIONS.you) : w === 'other' ? pick(AUCTIONS.other) : '')

  const place = (step: number) => {
    const t = Date.now()
    setNow(t)
    setAuction((a) => {
      const lot = a ?? open(t, DURATION, START)
      return bid(lot, 'you', lot.price + step, t)
    })
    // The other bidder answers once, a moment later, to show the price moving under you.
    if (!otherBid.current) {
      otherBid.current = true
      otherTimer.current = window.setTimeout(() => {
        setAuction((a) => (a ? bid(a, 'other', a.price + 20, Date.now()) : a))
      }, 1400)
    }
  }

  const reset = () => {
    window.clearTimeout(otherTimer.current)
    otherBid.current = false
    setAuction(null)
    setStage(-1)
  }

  const line = (e: AuctionEvent) => {
    if (e.kind === 'closed') return pick(AUCTIONS.closed)
    const mine = e.who === 'you'
    const text =
      e.kind === 'bid'
        ? mine ? AUCTIONS.yourBid : AUCTIONS.bidLine
        : e.reason === 'closed'
          ? mine ? AUCTIONS.yourRejectedClosed : AUCTIONS.rejectedClosed
          : mine ? AUCTIONS.yourRejectedLow : AUCTIONS.rejectedLow
    return fill(pick(text), { who: who(e.who), amount: money(e.amount) })
  }

  const price = auction?.price ?? START
  const leader = auction?.leader ?? null
  const closed = auction?.closed ?? false
  const left = auction ? Math.max(0, auction.endsAt - now) : DURATION
  const done = stage >= AUCTIONS.steps.length
  const running = stage >= 0 && !done
  // The close already has its own banner, so the log lists only the bids.
  const events = (auction?.log ?? []).filter((e) => e.kind !== 'closed')
  const log = [...events].reverse().slice(0, 5)

  return (
    <PieceFrame instruction={AUCTIONS.instruction} simulation={CODE ? { href: CODE } : undefined} onReset={reset}>
      <div className="auc">
        <div className="auc__lot" data-closed={closed || undefined}>
          <div className="auc__top">
            <p className="auc__name">{pick(AUCTIONS.lot)}</p>
            <p className="auc__left">
              <span className="sr-only">{pick(AUCTIONS.left)}: </span>
              <span className="dot">{closed ? '00:00' : clock(left)}</span>
            </p>
          </div>
          <dl className="auc__facts">
            <div>
              <dt>{pick(AUCTIONS.price)}</dt>
              <dd className="dot">{money(price)}</dd>
            </div>
            <div>
              <dt>{pick(AUCTIONS.leader)}</dt>
              <dd>{leader ? who(leader) : pick(AUCTIONS.nobody)}</dd>
            </div>
          </dl>

          {closed ? (
            <p className="auc__closed" role="status">
              <Gavel size={18} weight="bold" aria-hidden="true" />
              <span>
                {pick(AUCTIONS.closed)}.{' '}
                {leader
                  ? fill(pick(leader === 'you' ? AUCTIONS.youWon : AUCTIONS.won), { who: who(leader), amount: money(price) })
                  : pick(AUCTIONS.unsold)}
              </span>
            </p>
          ) : (
            <div className="auc__bids">
              {[10, 50].map((step) => (
                <button key={step} type="button" className="piece-btn" data-kind="primary" onClick={() => place(step)}>
                  {fill(pick(AUCTIONS.bid), { amount: `+${money(step)}` })}
                </button>
              ))}
            </div>
          )}

          {log.length > 0 && (
            <ol className="auc__log" aria-live="polite">
              {log.map((e, i) => (
                <li key={events.length - i} data-kind={e.kind}>
                  {line(e)}
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="auc__pipe">
          <p className="auc__name">{pick(AUCTIONS.pipelineTitle)}</p>
          <ol className="auc__steps">
            {AUCTIONS.steps.map((s, i) => {
              const state = i < stage ? 'passed' : i === stage ? 'running' : 'idle'
              const Icon = state === 'passed' ? CheckCircle : state === 'running' ? CircleNotch : Circle
              return (
                <li key={s.en} data-state={state}>
                  <Icon size={20} weight={state === 'idle' ? 'regular' : 'bold'} aria-hidden="true" />
                  <span>{pick(s)}</span>
                  {state !== 'idle' && (
                    <span className="auc__state">{pick(state === 'passed' ? AUCTIONS.passed : AUCTIONS.running)}</span>
                  )}
                </li>
              )
            })}
          </ol>
          <button type="button" className="piece-btn" onClick={() => setStage(0)} disabled={running}>
            <GitCommit size={18} weight="bold" aria-hidden="true" />
            {pick(AUCTIONS.push)}
          </button>
          <p className="sr-only" aria-live="polite">
            {running ? `${pick(AUCTIONS.running)}: ${pick(AUCTIONS.steps[stage])}` : done ? pick(AUCTIONS.passed) : ''}
          </p>
        </div>

        <p className="auc__capstone">
          <strong>{pick(AUCTIONS.capstoneTitle)}.</strong> {pick(AUCTIONS.capstone)}
        </p>
      </div>
    </PieceFrame>
  )
}
