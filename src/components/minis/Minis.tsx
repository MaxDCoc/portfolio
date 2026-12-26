import type { ComponentType, CSSProperties } from 'react'
import { Gavel } from '@phosphor-icons/react'
import type { ProjectSlug } from '../../content/slugs'
import { MINI_COPY as C } from '../../content/minis'
import { useI18n } from '../../lib/i18n'
import { Canoe, Island, Tent, TENT_X } from '../art/Eden'
import { Dog, Doghouse } from '../art/Michicho'
import './minis.css'

/*
 * Small live previews. Each one plays a short sequence of what its case-study piece does when it
 * scrolls into view, and again from time to time (lib/turns.ts). A featured project has it on its
 * card of the home grid; one that left the grid keeps it at the top of its own page (CaseMini.tsx).
 * Their resting style is the last frame, so with reduced motion they simply show it.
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
        <s className="mini__was">{pick(C.crowdwisdom.backtest)}</s>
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

/** Michicho: the vet stamps each transfer, what is left goes down and the dog gets closer to its house. */
function Michicho() {
  const { pick } = useI18n()
  const c = C.michicho
  return (
    <div className="mini mini--michicho">
      <span className="mini__sky" />
      <p className="mini__owes">
        <span>{pick(c.owes)}</span>
        <span className="mini__left">
          <span className="mini__fall">
            {c.left.map((v) => (
              <span key={v.en}>{pick(v)}</span>
            ))}
          </span>
        </span>
        <span className="mini__stamp">{pick(c.stamp)}</span>
      </p>
      <div className="mini__meadow">
        <svg className="mini__hills" viewBox="0 0 400 120" preserveAspectRatio="none">
          <path d="M0 120C50 72 140 24 232 24s118 20 168 10v86z" fill="#a9dcbb" />
          <path d="M0 120C50 88 150 70 250 72s110 12 150 6v42z" fill="#8fd3a8" />
        </svg>
        <span className="mini__path" />
        <Doghouse className="mini__house" />
        <span className="mini__walker">
          <Dog className="mini__dog" />
        </span>
      </div>
    </div>
  )
}

/** Edén: night on the island. The tents light up one by one as the families come in. */
function Eden() {
  const { pick } = useI18n()
  const c = C.eden
  return (
    <div className="mini mini--eden">
      <span className="mini__sky" />
      <p className="mini__sleep">
        <span className="mini__left">
          <span className="mini__fall">
            {c.people.map((n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        </span>
        <span>{pick(c.label)}</span>
      </p>
      <div className="mini__isle">
        <Island>
          {TENT_X.map((x, i) => (
            <Tent key={x} x={x} i={i} light={1} style={at(i)} />
          ))}
        </Island>
        <Canoe className="mini__canoe" state="moored" />
      </div>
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

/** The administrative cost of each month, January 2023 to December 2024, from the dashboard's own data (0 to 12 million). */
const FABIANA_LINE =
  '0.0,72.0 10.4,71.9 20.9,74.4 31.3,63.4 41.7,67.7 52.2,70.1 62.6,57.6 73.0,59.8 83.5,52.9 93.9,57.2 104.3,57.0 114.8,44.7 125.2,53.4 135.7,47.4 146.1,44.0 156.5,48.6 167.0,30.5 177.4,39.0 187.8,33.1 198.3,33.2 208.7,6.3 219.1,9.6 229.6,10.2 240.0,3.9'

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
        <svg viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden="true">
          <line x1="0" y1="99" x2="240" y2="99" />
          <polyline points={FABIANA_LINE} />
        </svg>
        <span className="mini__cover" />
      </div>
      <p className="mini__caption mini__months">{pick(c.months)}</p>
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
  michicho: Michicho,
  eden: Eden,
  eike: Eike,
  'cuentas-claras': CuentasClaras,
  auctions: Auctions,
  deployflow: DeployFlow,
  'la-fabiana': LaFabiana,
  voltcare: VoltCare,
}

export const hasMini = (slug: ProjectSlug): boolean => slug in MINIS

/** The preview of one project, or nothing for a project without one. */
export function Mini({ slug }: { slug: ProjectSlug }) {
  const Preview = MINIS[slug]
  return Preview ? <Preview /> : null
}
