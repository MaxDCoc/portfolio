import type { ComponentType, CSSProperties } from 'react'
import { Gavel } from '@phosphor-icons/react'
import type { ProjectSlug } from '../../content/slugs'
import { MINI_COPY as C } from '../../content/minis'
import { useI18n } from '../../lib/i18n'
import './minis.css'

/*
 * Small live previews for the home grid, one per featured project. Each one plays a short
 * sequence of what its case-study piece does when its card scrolls into view, and again from time
 * to time (lib/turns.ts). Their resting style is the last frame, so with reduced motion they
 * simply show it.
 */

const at = (i: number, extra?: Record<string, string>) => ({ '--i': i, ...extra }) as CSSProperties

function Susi() {
  const { pick } = useI18n()
  const last = C.susi.length - 1
  return (
    <ol className="mini mini--susi">
      {C.susi.map((step, i) => (
        <li key={step.en} style={at(i)} data-last={i === last || undefined}>
          <span className="mini__node" />
          <span className="mini__step">{pick(step)}</span>
        </li>
      ))}
    </ol>
  )
}

/** Three failed checks in a row open an incident in faro, and passing checks close it. */
const FARO_FAILS = new Set([19, 20, 21])

function Faro() {
  const { pick } = useI18n()
  return (
    <div className="mini mini--faro">
      <p className="mini__status">
        <span className="mini__down">{pick(C.faro.down)}</span>
        <span className="mini__up">{pick(C.faro.up)}</span>
      </p>
      <div className="mini__bars">
        {Array.from({ length: 30 }, (_, i) => (
          <span key={i} style={at(i)} data-fail={FARO_FAILS.has(i) || undefined} />
        ))}
      </div>
    </div>
  )
}

function CrowdWisdom() {
  const { pick } = useI18n()
  return (
    <div className="mini mini--crowd">
      <p className="mini__big dot">
        <span className="mini__was">{pick(C.crowdwisdom.backtest)}</span>
        <span className="mini__strike" />
      </p>
      <p className="mini__corr">
        <span className="dot">{pick(C.crowdwisdom.correlation)}</span>
        <span>{pick(C.crowdwisdom.label)}</span>
      </p>
    </div>
  )
}

function DataLeak() {
  const { pick } = useI18n()
  return (
    <div className="mini mini--dataleak">
      {C.dataleak.layers.map((name, i) => (
        <p key={name} className="mini__layer" style={at(i)} data-layer={name.toLowerCase()}>
          <span className="mini__bar" />
          <span className="mini__name">{name}</span>
        </p>
      ))}
      <p className="mini__caption">{pick(C.dataleak.tables)}</p>
    </div>
  )
}

function Climax() {
  const { pick } = useI18n()
  return (
    <div className="mini mini--climax">
      <p className="mini__caption">{pick(C.climax.caption)}</p>
      <ul className="mini__rules">
        {C.climax.rules.map((r, i) => (
          <li key={r.months} style={at(i)}>
            <span className="mini__plus dot">+{r.months}</span>
            <span className="mini__rule">{pick(r.label)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Carpincho() {
  return (
    <div className="mini mini--carpincho dot">
      <p>
        <span className="mini__prompt">&gt;</span>{' '}
        <span className="mini__type">
          PING
          <span className="mini__cover" />
        </span>
      </p>
      <p className="mini__reply">PONG</p>
    </div>
  )
}

/** ChePrecio: the price, divided by the years it lasts, lands somewhere between cheap and expensive. */
function ChePrecio() {
  const { pick } = useI18n()
  const c = C.cheprecio
  return (
    <div className="mini mini--cheprecio">
      <ol className="mini__sum">
        {c.steps.map((s, i) => (
          <li key={s.label.en} style={at(i)} data-sign={['', '÷', '='][i]}>
            <span className="mini__amount">{pick(s.value)}</span>
            <span className="mini__unit">{pick(s.label)}</span>
          </li>
        ))}
      </ol>
      <div className="mini__scale">
        <div className="mini__track">
          <span className="mini__pin" />
        </div>
        <p className="mini__ends">
          <span>{pick(c.cheap)}</span>
          <span>{pick(c.expensive)}</span>
        </p>
      </div>
      <p className="mini__verdict">{pick(c.verdict)}</p>
    </div>
  )
}

/** Eike: the paper number comes out, and the list moves on while the internet is gone. */
function Eike() {
  const { pick } = useI18n()
  const c = C.eike
  return (
    <div className="mini mini--eike">
      <p className="mini__net">
        <span className="mini__off">{pick(c.offline)}</span>
        <span className="mini__on">{pick(c.online)}</span>
      </p>
      <span className="mini__slot" />
      <div className="mini__paper">
        <div className="mini__ticket">
          <p>{pick(c.serving)}</p>
          <p className="mini__turn">
            <span className="mini__digits">
              {[1, 2, 3].map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}

/** Cuentas claras: each debt keeps running until its month, and the plan closes them one by one. */
function CuentasClaras() {
  const { pick } = useI18n()
  const c = C['cuentas-claras']
  return (
    <div className="mini mini--cuentas">
      <ul className="mini__debts">
        {c.debts.map((d, i) => (
          <li key={d.name.en} style={at(i, { '--w': `${(d.months / c.total) * 100}%` })}>
            <span className="mini__debt">{pick(d.name)}</span>
            <span className="mini__lane">
              <span className="mini__run">
                <b>{d.months}</b>
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mini__caption">{pick(c.caption)}</p>
    </div>
  )
}

function Auctions() {
  const { pick } = useI18n()
  return (
    <div className="mini mini--auctions">
      <p className="mini__clock dot">
        00:0
        <span className="mini__roll">
          <span className="mini__digits">
            {[5, 4, 3, 2, 1, 0].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </span>
        </span>
      </p>
      <p className="mini__closed">
        <Gavel size={16} weight="bold" aria-hidden="true" />
        {pick(C.auctions.closed)}
      </p>
    </div>
  )
}

/** DeployFlow: the API answers 202, the job crosses the queue, and the worker runs each stage. */
function DeployFlow() {
  const c = C.deployflow
  return (
    <div className="mini mini--dfl">
      <ol className="mini__hops">
        {c.path.map((s, i) => (
          <li key={s} style={at(i)}>
            {s}
          </li>
        ))}
      </ol>
      <p className="mini__code dot">{c.accepted}</p>
      <ol className="mini__stages">
        {c.stages.map((s, i) => (
          <li key={s} style={at(i)}>
            {s}
          </li>
        ))}
      </ol>
    </div>
  )
}

/** The shape of the line is a sketch; the figures beside it are the real report's. */
const FABIANA_LINE =
  '0,44 10,40 20,48 30,36 40,42 50,32 60,38 70,27 80,35 90,31 100,40 110,25 120,33 130,28 140,37 150,23 160,31 170,27 180,35 190,21 200,29 210,25 220,33 230,23 240,27'

function LaFabiana() {
  const { pick } = useI18n()
  const c = C['la-fabiana']
  return (
    <div className="mini mini--fabiana">
      <div className="mini__kpi">
        <p className="mini__value dot">{pick(c.value)}</p>
        <p className="mini__kpi-label">{pick(c.label)}</p>
        <p className="mini__caption">{pick(c.target)}</p>
      </div>
      <div className="mini__chart">
        <svg viewBox="0 0 240 100" preserveAspectRatio="none">
          <line x1="0" y1="74" x2="240" y2="74" />
          <polyline points={FABIANA_LINE} />
        </svg>
        <span className="mini__cover" />
      </div>
    </div>
  )
}

/** Eight points per segment, each starting from its own fixed spot so the scatter looks the same every time. */
const VOLT_DOTS = Array.from({ length: 24 }, (_, n) => ({
  cluster: n % 3,
  dx: ((n * 53) % 280) - 140,
  dy: ((n * 29) % 100) - 50,
}))

function VoltCare() {
  const { pick } = useI18n()
  return (
    <div className="mini mini--voltcare">
      <div className="mini__clusters">
        {[0, 1, 2].map((c) => (
          <div key={c} className="mini__cluster" data-c={c}>
            {VOLT_DOTS.filter((d) => d.cluster === c).map((d, k) => (
              <span key={k} style={at(k, { '--dx': `${d.dx}px`, '--dy': `${d.dy}px` })} />
            ))}
          </div>
        ))}
      </div>
      <p className="mini__caption">{pick(C.voltcare.label)}</p>
    </div>
  )
}

const MINIS: Partial<Record<ProjectSlug, ComponentType>> = {
  susi: Susi,
  faro: Faro,
  crowdwisdom: CrowdWisdom,
  dataleak: DataLeak,
  climax: Climax,
  carpincho: Carpincho,
  cheprecio: ChePrecio,
  eike: Eike,
  'cuentas-claras': CuentasClaras,
  auctions: Auctions,
  deployflow: DeployFlow,
  'la-fabiana': LaFabiana,
  voltcare: VoltCare,
}

/** The preview for one featured project, or nothing for a project without one. */
export function Mini({ slug }: { slug: ProjectSlug }) {
  const Preview = MINIS[slug]
  return Preview ? <Preview /> : null
}
