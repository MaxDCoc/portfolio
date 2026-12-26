import { useMemo } from 'react'
import type { Lang } from '../content/types'
import type { ProjectSlug } from '../content/slugs'
import { shot, type Img } from '../lib/assets'
import './covers.css'

/**
 * One cover per project. Where a real screenshot exists it is used as is; where it does not,
 * the cover is a diagram built from facts that are in the CV or the README (never invented UI).
 */

function Photo({ img, sizes }: { img: Img; sizes: string }) {
  return (
    <img
      src={img.src}
      srcSet={img.srcSet}
      sizes={sizes}
      width={img.width}
      height={img.height}
      alt=""
      loading="lazy"
      decoding="async"
    />
  )
}

function Phone({ name, className }: { name: string; className: string }) {
  const img = shot(name)
  if (!img) return null
  return (
    <figure className={`phone ${className}`}>
      <Photo img={img} sizes="(min-width: 1024px) 16vw, 36vw" />
    </figure>
  )
}

function Browser({ name, className = '' }: { name: string; className?: string }) {
  const img = shot(name)
  if (!img) return null
  return (
    <figure className={`browser ${className}`}>
      <Photo img={img} sizes="(min-width: 1024px) 44vw, 90vw" />
    </figure>
  )
}

const T = {
  portfolio: { en: 'backtest portfolio, 2024. Discarded.', es: 'cartera del backtest, 2024. Descartada.' },
  carpincho: {
    en: ['256 shards', 'Append-only file', 'Pub/sub', 'Fuzz-tested parser'],
    es: ['256 shards', 'Archivo append-only', 'Pub/sub', 'Parser probado con fuzzing'],
  },
  index: { en: 'the index', es: 'el índice' },
  corr: { en: 'conversation vs return, same day to next day', es: 'conversación vs retorno, del mismo día al siguiente' },
  beta: { en: 'portfolio beta', es: 'beta de la cartera' },
  steps: {
    en: ['Practice', 'Indicator', 'Measurement', 'Evidence', 'Validation', 'Dashboard'],
    es: ['Práctica', 'Indicador', 'Medición', 'Evidencia', 'Validación', 'Tablero'],
  },
  clients: { en: 'Clients', es: 'Clientes' },
  replicas: { en: 'API replicas', es: 'Réplicas de la API' },
  pipeline: { en: 'GitHub Actions', es: 'GitHub Actions' },
  validator: { en: 'validator', es: 'validador' },
  tennis: {
    en: { outlook: 'Outlook', humidity: 'Humidity', wind: 'Wind', yes: 'Yes', no: 'No', sunny: 'Sunny', overcast: 'Overcast', rain: 'Rain', high: 'High', normal: 'Normal', strong: 'Strong', weak: 'Weak' },
    es: { outlook: 'Pronóstico', humidity: 'Humedad', wind: 'Viento', yes: 'Sí', no: 'No', sunny: 'Soleado', overcast: 'Nublado', rain: 'Lluvia', high: 'Alta', normal: 'Normal', strong: 'Fuerte', weak: 'Débil' },
  },
  layers: { en: ['Layers', 'Spatial query', 'Legend'], es: ['Capas', 'Consulta espacial', 'Leyenda'] },
}

/** Spanish writes decimals with a comma. */
const fig = (text: string, lang: Lang) => (lang === 'es' ? text.replace(/(\d)\.(\d)/g, '$1,$2') : text)

function CrowdWisdom({ lang }: { lang: Lang }) {
  return (
    <div className="cover cover--cw">
      <p className="cw__big dot">
        <s>{fig('+55.0%', lang)}</s>
      </p>
      <p className="cw__note">{T.portfolio[lang]}</p>
      <dl className="cw__facts">
        <div>
          <dt className="dot">{fig('+8.8%', lang)}</dt>
          <dd>{T.index[lang]}</dd>
        </div>
        <div>
          <dt className="dot">{fig('0.15 → 0.01', lang)}</dt>
          <dd>{T.corr[lang]}</dd>
        </div>
        <div>
          <dt className="dot">{fig('β 2.25', lang)}</dt>
          <dd>{T.beta[lang]}</dd>
        </div>
      </dl>
    </div>
  )
}

function ChePrecio() {
  return (
    <div className="cover cover--cp">
      <Phone name="cheprecio-home" className="cp__phone cp__phone--a" />
      <Phone name="cheprecio-verdict" className="cp__phone cp__phone--b" />
      <Phone name="cheprecio-where" className="cp__phone cp__phone--c" />
    </div>
  )
}

/** A QR-like grid: the Bienal votes through QR codes. Deterministic, not scannable. */
function qrMatrix(size = 21, seed = 11): boolean[][] {
  let s = seed
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 2 ** 32
  }
  const cells = Array.from({ length: size }, () => Array.from({ length: size }, () => rnd() > 0.5))
  const finder = (ox: number, oy: number) => {
    for (let y = -1; y <= 7; y++) {
      for (let x = -1; x <= 7; x++) {
        const cx = ox + x
        const cy = oy + y
        if (cx < 0 || cy < 0 || cx >= size || cy >= size) continue
        const inside = x >= 0 && x <= 6 && y >= 0 && y <= 6
        const ring = x === 0 || x === 6 || y === 0 || y === 6
        const core = x >= 2 && x <= 4 && y >= 2 && y <= 4
        cells[cy][cx] = inside && (ring || core)
      }
    }
  }
  finder(0, 0)
  finder(size - 7, 0)
  finder(0, size - 7)
  return cells
}

function Bienal() {
  const cells = useMemo(() => qrMatrix(), [])
  return (
    <div className="cover cover--bienal">
      <svg viewBox="0 0 21 21" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
        {cells.flatMap((row, y) => row.map((on, x) => (on ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null)))}
      </svg>
    </div>
  )
}

function Auctions({ lang }: { lang: Lang }) {
  return (
    <div className="cover cover--diagram">
      <svg viewBox="0 0 440 300" aria-hidden="true" focusable="false">
        <g className="dg-line">
          <path d="M92 70 H132" />
          <path d="M214 70 H250 M232 70 V34 M232 70 V106 M232 34 H250 M232 106 H250" />
          <path d="M324 34 H352 M324 70 H352 M324 106 H352 M352 34 V106 M352 70 H372" />
          <path d="M60 196 H152" />
        </g>
        <g className="dg-box">
          <rect x="12" y="46" width="80" height="48" rx="10" />
          <rect x="132" y="46" width="82" height="48" rx="10" className="dg-accent" />
          <rect x="250" y="14" width="74" height="40" rx="10" />
          <rect x="250" y="50" width="74" height="40" rx="10" />
          <rect x="250" y="86" width="74" height="40" rx="10" />
          <rect x="372" y="46" width="60" height="48" rx="10" />
          <rect x="12" y="172" width="48" height="48" rx="10" />
          <rect x="152" y="172" width="100" height="48" rx="10" />
        </g>
        <g className="dg-text">
          <text x="52" y="75">{T.clients[lang]}</text>
          <text x="173" y="75">Traefik</text>
          <text x="287" y="39">API 1</text>
          <text x="287" y="75">API 2</text>
          <text x="287" y="111">API 3</text>
          <text x="402" y="75">Redis</text>
          <text x="36" y="201">CI</text>
          <text x="202" y="201">{T.pipeline[lang]}</text>
          <text x="202" y="240" className="dg-small">Semgrep + tests</text>
        </g>
      </svg>
    </div>
  )
}

function DeployFlow({ lang }: { lang: Lang }) {
  return (
    <div className="cover cover--diagram">
      <svg viewBox="0 0 440 300" aria-hidden="true" focusable="false">
        <g className="dg-line">
          <path d="M92 70 H132 M172 94 V132 M214 70 H250 M324 70 H352 M392 94 V132" />
          <path d="M60 196 H150 M60 196 V94 M290 196 H392 M392 196 V172" />
        </g>
        <g className="dg-box">
          <rect x="12" y="46" width="80" height="48" rx="10" />
          <rect x="132" y="46" width="82" height="48" rx="10" />
          <rect x="132" y="132" width="82" height="40" rx="10" />
          <rect x="250" y="46" width="74" height="48" rx="10" className="dg-accent" />
          <rect x="352" y="46" width="80" height="48" rx="10" />
          <rect x="352" y="132" width="80" height="40" rx="10" />
          <rect x="150" y="214" width="140" height="48" rx="10" />
        </g>
        <g className="dg-text">
          <text x="52" y="75">POST</text>
          <text x="173" y="75">API</text>
          <text x="173" y="157" className="dg-small">{T.validator[lang]}</text>
          <text x="287" y="75">RabbitMQ</text>
          <text x="392" y="75">worker</text>
          <text x="392" y="157">Redis</text>
          <text x="220" y="243">Jaeger + Prometheus</text>
        </g>
      </svg>
    </div>
  )
}

function Susi({ lang }: { lang: Lang }) {
  return (
    <div className="cover cover--susi">
      <ol>
        {T.steps[lang].map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </div>
  )
}

function Gis({ lang }: { lang: Lang }) {
  const labels = T.layers[lang]
  return (
    <div className="cover cover--diagram">
      <svg viewBox="0 0 440 300" aria-hidden="true" focusable="false">
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(0 ${i * 70})`} className={`gis-layer gis-layer--${i}`}>
            <polygon points="220,24 360,84 220,144 80,84" />
          </g>
        ))}
        <g className="dg-text">
          {labels.map((label, i) => (
            <text key={label} x="380" y={92 + i * 70} textAnchor="start">
              {label}
            </text>
          ))}
        </g>
      </svg>
    </div>
  )
}

/** The Play Tennis tree: the classic C4.5 example the repo's tests use. */
function C45({ lang }: { lang: Lang }) {
  const w = T.tennis[lang]
  return (
    <div className="cover cover--diagram">
      <svg viewBox="0 0 440 300" aria-hidden="true" focusable="false">
        <g className="dg-line">
          <path d="M220 52 L96 118 M220 52 L220 118 M220 52 L344 118" />
          <path d="M96 150 L46 218 M96 150 L146 218 M344 150 L294 218 M344 150 L394 218" />
        </g>
        <g className="dg-box">
          <rect x="170" y="22" width="100" height="32" rx="16" className="dg-accent" />
          <rect x="52" y="118" width="88" height="32" rx="16" />
          <rect x="300" y="118" width="88" height="32" rx="16" />
          <rect x="190" y="118" width="60" height="32" rx="16" className="dg-yes" />
          <rect x="16" y="218" width="60" height="30" rx="15" className="dg-no" />
          <rect x="116" y="218" width="60" height="30" rx="15" className="dg-yes" />
          <rect x="264" y="218" width="60" height="30" rx="15" className="dg-no" />
          <rect x="364" y="218" width="60" height="30" rx="15" className="dg-yes" />
        </g>
        <g className="dg-text">
          <text x="220" y="43">{w.outlook}</text>
          <text x="96" y="139">{w.humidity}</text>
          <text x="344" y="139">{w.wind}</text>
          <text x="220" y="139">{w.yes}</text>
          <text x="46" y="238">{w.no}</text>
          <text x="146" y="238">{w.yes}</text>
          <text x="294" y="238">{w.no}</text>
          <text x="394" y="238">{w.yes}</text>
        </g>
        <g className="dg-text dg-small">
          <text x="126" y="84">{w.sunny}</text>
          <text x="248" y="100">{w.overcast}</text>
          <text x="312" y="84">{w.rain}</text>
          <text x="46" y="188">{w.high}</text>
          <text x="148" y="190">{w.normal}</text>
          <text x="284" y="188">{w.strong}</text>
          <text x="398" y="190">{w.weak}</text>
        </g>
      </svg>
    </div>
  )
}

function Taller() {
  return (
    <div className="cover cover--taller">
      <p className="dot taller__big">C#</p>
      <ul>
        <li>.NET 8</li>
        <li>Blazor</li>
        <li>Entity Framework Core</li>
        <li>SQL Server</li>
      </ul>
    </div>
  )
}

/** carpincho has no screen to capture: it speaks RESP2 over TCP. The cover lists what the README documents. */
function Carpincho({ lang }: { lang: Lang }) {
  return (
    <div className="cover cover--taller">
      <p className="dot taller__big taller__big--long">RESP2</p>
      <ul>
        {T.carpincho[lang].map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  )
}

export function Cover({ slug, lang }: { slug: ProjectSlug; lang: Lang }) {
  switch (slug) {
    case 'lockit': {
      const locker = shot('locker-card')
      return (
        <div className="cover cover--lockit">
          {locker && (
            <img
              className="cover__locker"
              src={locker.src}
              srcSet={locker.srcSet}
              sizes="(min-width: 1024px) 40vw, 80vw"
              width={locker.width}
              height={locker.height}
              alt=""
              loading="lazy"
              decoding="async"
            />
          )}
          <Phone name="lockit-home" className="cover__phone cover__phone--a" />
          <Phone name="lockit-code" className="cover__phone cover__phone--b" />
        </div>
      )
    }
    case 'crowdwisdom':
      return <CrowdWisdom lang={lang} />
    case 'climax':
      return (
        <div className="cover cover--climax">
          <Browser name="climax-desktop" className="cover__browser" />
          <Phone name="climax-mobile" className="cover__phone cover__phone--c" />
        </div>
      )
    case 'cheprecio':
      return <ChePrecio />
    case 'michicho':
    case 'eden':
      return (
        <div className="cover cover--duo">
          <Browser name={`${slug}-desktop`} />
          <Phone name={`${slug}-mobile`} className="cover__phone cover__phone--c" />
        </div>
      )
    case 'eike':
      return (
        <div className="cover cover--duo">
          <Browser name="eike-desktop" />
          <Phone name="eike-mobile" className="cover__phone cover__phone--c" />
        </div>
      )
    case 'cuentas-claras':
      return (
        <div className="cover cover--duo">
          <Browser name="cuentas-desktop" />
          <Phone name="cuentas-mobile" className="cover__phone cover__phone--c" />
        </div>
      )
    case 'la-fabiana':
      return (
        <div className="cover cover--shot">
          <Browser name="fabiana" />
        </div>
      )
    case 'voltcare':
      return (
        <div className="cover cover--shot">
          <Browser name="voltcare" />
        </div>
      )
    case 'faro':
      return (
        <div className="cover cover--shot">
          <Browser name="faro-dark" />
        </div>
      )
    case 'flota-ops':
      return (
        <div className="cover cover--shot">
          <Browser name="flota-n8n" />
        </div>
      )
    case 'carpincho':
      return <Carpincho lang={lang} />
    case 'auctions':
      return <Auctions lang={lang} />
    case 'deployflow':
      return <DeployFlow lang={lang} />
    case 'susi':
      return <Susi lang={lang} />
    case 'bienal':
      return <Bienal />
    case 'gis-viewer':
      return <Gis lang={lang} />
    case 'c45':
      return <C45 lang={lang} />
    case 'taller':
      return <Taller />
  }
}
