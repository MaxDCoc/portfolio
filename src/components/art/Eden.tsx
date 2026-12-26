import { memo, type CSSProperties, type ReactNode } from 'react'

/*
 * Edén's own drawings, from web/src/dibujos of the project: the island of water hyacinths where every
 * module is a tent, lit when somebody sleeps in it, and the canoe that carries the changes to the server.
 */
const GREENS = ['#2f8a63', '#3f9d70', '#267253', '#55ae7e', '#1f6b4f']
const CANVAS = [
  ['#fbfaf5', '#dfe0ea'],
  ['#e9eefc', '#c7d0ea'],
  ['#fdf1dc', '#ead5b2'],
]

/** Always the same leaves in the same place: a small generator with a fixed seed. */
function scatter(seed: number) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

function Leaf({ x, y, r, turn, tone }: { x: number; y: number; r: number; turn: number; tone: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d={`M0 ${-r * 0.7}C${-r * 0.95} ${-r * 0.6} ${-r * 1.05} ${-r * 1.7} 0 ${-r * 2.05}C${r * 1.05} ${-r * 1.7} ${r * 0.95} ${-r * 0.6} 0 ${-r * 0.7}z`} fill={tone} />
      <path d={`M0 0V${-r * 1.7}`} stroke="#fff" strokeOpacity=".22" strokeWidth={r * 0.08} strokeLinecap="round" />
    </g>
  )
}

function Flower({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  const petals = [
    [-5, -15, 200],
    [5, -16, 150],
    [-5, -23, 230],
    [5, -24, 120],
    [0, -20, 180],
    [-2, -30, 330],
    [3, -31, 30],
  ]
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M0 0c1-8 0-14 0-20" stroke="#5f9c74" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {petals.map(([a, b, turn], i) => (
        <ellipse key={i} cx={a} cy={b} rx="4.6" ry="3.3" transform={`rotate(${turn} ${a} ${b})`} fill={i % 2 ? '#a394ec' : '#8573de'} />
      ))}
      <circle cx="0" cy="-24" r="1.7" fill="#ffc93d" />
    </g>
  )
}

function rim(side: 'back' | 'front') {
  const next = scatter(side === 'back' ? 11 : 29)
  const n = side === 'back' ? 20 : 26
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1)
    const angle = side === 'back' ? Math.PI * (1.04 + t * 0.92) : Math.PI * (0.985 - t * 0.97)
    const round = (v: number) => Math.round(v * 10) / 10
    return {
      x: round(280 + Math.cos(angle) * (250 + next() * 12)),
      y: round(222 + Math.sin(angle) * (side === 'back' ? 74 : 50) + (side === 'back' ? 10 : 8)),
      r: round((side === 'back' ? 8 : 12) + next() * 5),
      turn: round((t - 0.5) * (side === 'back' ? 46 : 74) + (next() - 0.5) * 24),
      tone: GREENS[Math.floor(next() * GREENS.length)],
    }
  })
}
const BACK = rim('back')
const FRONT = rim('front')

const Rim = memo(function Rim({ side }: { side: 'back' | 'front' }) {
  return (
    <>
      {(side === 'back' ? BACK : FRONT).map((leaf) => (
        <Leaf key={leaf.x} {...leaf} />
      ))}
      {side === 'back' ? (
        <>
          <Flower x={70} y={178} k={0.8} />
          <Flower x={494} y={180} k={0.85} />
        </>
      ) : (
        <>
          <Flower x={52} y={244} k={1.05} />
          <Flower x={118} y={266} k={1.2} />
          <Flower x={420} y={270} k={1.15} />
          <Flower x={508} y={246} />
        </>
      )}
    </>
  )
})

/** One tent. `light` goes from 0 to 1: how much of it is taken. */
export function Tent({ x, y = 206, i, light, k = 1.25, style }: { x: number; y?: number; i: number; light: number; k?: number; style?: CSSProperties }) {
  const [front, side] = CANVAS[i % CANVAS.length]
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} className="tent" style={{ '--light': light, ...style } as CSSProperties} data-lit={light > 0 || undefined}>
      <ellipse cx="2" cy="1" rx="27" ry="5" fill="#2b5b45" opacity=".28" />
      <ellipse className="tent__glow" cx="0" cy="-8" rx="32" ry="22" fill="#ffc93d" />
      <path d="M-6-32 16-34 27-2 11 0z" fill={side} />
      <path d="M-24 0-6-32 11 0z" fill={front} />
      <path d="M-13 0-6.5-20 1 0z" fill="#4d5d6b" />
      <path className="tent__door" d="M-13 0-6.5-20 1 0z" fill="#ffc93d" />
      <path d="M-6-32v-6l7 2.5-7 2.5" fill="#8573de" />
    </g>
  )
}

/** The island. What goes on it, the tents, comes as children. */
export function Island({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg className={className} viewBox="0 100 560 216" aria-hidden="true">
      <ellipse cx="280" cy="286" rx="246" ry="24" fill="#0d1226" opacity=".3" />
      <Rim side="back" />
      <path d="M34 226c4-46 76-86 244-86s244 40 248 86c2 34-88 58-246 58S30 262 34 226z" fill="#5aa877" />
      <path d="M50 222c8-38 78-70 228-70s222 34 232 70c-30 22-104 34-230 34S76 246 50 222z" fill="#79bf8b" />
      <path d="M210 246c30-20 60-28 74-54 4-10 0-18-6-26" stroke="#e8d3a6" strokeWidth="13" fill="none" strokeLinecap="round" opacity=".75" />
      {children}
      <Rim side="front" />
    </svg>
  )
}

export type CanoeState = 'moored' | 'rowing' | 'anchored'

/** Moored: everything got there. Rowing: the changes are on their way. Anchored: they wait for the signal. */
export function Canoe({ state, load = 0, className }: { state: CanoeState; load?: number; className?: string }) {
  return (
    <svg className={className ? `canoe ${className}` : 'canoe'} data-state={state} viewBox="-10 -34 140 78" aria-hidden="true">
      <g className="canoe__hull">
        {state !== 'moored' &&
          Array.from({ length: Math.min(3, load) }, (_, i) => (
            <g key={i} transform={`translate(${72 + i * 12} ${i % 2 ? -7 : -3})`}>
              <rect x="-7" y="-12" width="14" height="15" rx="2" fill={i % 2 ? '#d9a868' : '#e8bd80'} />
              <path d="M-7-6H7M0-12v6" stroke="#a87340" strokeWidth="1.3" />
            </g>
          ))}
        {state === 'rowing' ? (
          <g>
            <path d="M31 4c-1-14 3-21 11-21s12 8 11 21z" fill="#8573de" />
            <circle cx="43" cy="-23" r="6.5" fill="#cf9669" />
            <path d="M32-25h22c-2-4-5-8-11-8s-9 4-11 8z" fill="#ffc93d" />
            <g className="canoe__oar">
              <path d="M26-22 62 26" stroke="#7a4e2d" strokeWidth="2.6" strokeLinecap="round" />
              <ellipse cx="65" cy="30" rx="4" ry="9" transform="rotate(-37 65 30)" fill="#a66f43" />
              <path d="M39-10 45 0" stroke="#cf9669" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        ) : (
          <path d="M20 2 74-11" stroke="#a66f43" strokeWidth="2.6" strokeLinecap="round" />
        )}
        <path d="M0-4c10 9 100 9 120 0-3 14-14 22-30 22H34C16 18 4 10 0-4z" fill="#8a5a35" />
        <path d="M0-4c10 9 100 9 120 0-1 4-2 7-4 9-22 7-90 7-111 1C2 3 1 0 0-4z" fill="#a66f43" />
      </g>
      {state === 'anchored' && (
        <g stroke="#c8cede" fill="none" strokeLinecap="round">
          <path d="M112 4c6 8 6 14 5 20" strokeWidth="1.5" strokeDasharray="3 2" />
          <path d="M117 24v12M112 27h10M109 32c1 6 15 6 16 0" strokeWidth="2.2" />
        </g>
      )}
      <path d="M2 22c12-5 20 4 32 0s20 4 32 0 20 4 32 0 16 2 24-1" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".45" />
    </svg>
  )
}

/** Where the five tents of the examples stand on the island. */
export const TENT_X = [118, 194, 270, 346, 424]
