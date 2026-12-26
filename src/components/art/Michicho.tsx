import type { CSSProperties } from 'react'

/*
 * Michicho's own drawings, from src/componentes/dibujos.tsx of the project: the dog that walks and the
 * doghouse it gets to once the debt is covered. The parts that move have a class; each place animates them.
 */
const INK = '#1c2747'
const FUR = { base: '#c98a4b', dark: '#8e5a2b', light: '#f6e3c8' }

const from = (x: number, y: number): CSSProperties => ({ transformOrigin: `${x}px ${y}px` })

export function Dog({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 164 122" aria-hidden="true">
      <path className="dog__tail" style={from(45, 56)} d="M48 58C36 54 27 43 29 29" stroke={FUR.base} strokeWidth="10" strokeLinecap="round" fill="none" />
      <rect className="dog__leg" style={from(64, 74)} x="58" y="68" width="12" height="46" rx="6" fill={FUR.dark} />
      <rect className="dog__leg dog__leg--b" style={from(111, 74)} x="105" y="68" width="12" height="46" rx="6" fill={FUR.dark} />
      <path d="M42 62C42 47 52 42 66 42h40c14 0 21 8 20 20-1 15-9 23-22 23H64C50 85 42 77 42 62Z" fill={FUR.base} />
      <path d="M66 42h22c-1 12-8 19-18 18-9-1-12-10-4-18Z" fill={FUR.dark} opacity=".55" />
      <path d="M62 85c10-9 32-9 44-1-1 1-2 1-3 1Z" fill={FUR.light} />
      <rect className="dog__leg dog__leg--b" style={from(52, 74)} x="46" y="68" width="12.5" height="47" rx="6.25" fill={FUR.base} />
      <rect className="dog__leg" style={from(122, 72)} x="113" y="68" width="12.5" height="47" rx="6.25" fill={FUR.base} />
      <path d="M108 60c0-12 4-22 12-28l12 26c-6 9-17 11-24 2Z" fill={FUR.base} />
      <path d="M108.5 47.5c6 6 13 9 20.5 9.5" stroke="#2b46d9" strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="121" cy="61" r="4.4" fill="#e3ee5b" stroke={INK} strokeWidth="1.2" />
      <circle cx="129" cy="31" r="19" fill={FUR.base} />
      <rect x="133" y="28" width="27" height="17" rx="8.5" fill={FUR.light} />
      <path d="M143 44c0 7 1 11 5 11s5-4 4-11Z" fill="#ff7d8e" />
      <path d="M139 41.5c4 3 11 3 16 0" stroke={INK} strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <ellipse cx="157" cy="31" rx="5" ry="4.2" fill={INK} />
      <circle cx="136" cy="24" r="3.2" fill={INK} />
      <circle cx="137.1" cy="22.8" r="1.1" fill="#fff" />
      <path d="M122 14c-10-2-17 8-18 20-1 9 4 15 10 13 7-2 9-10 11-18 1-6 2-13-3-15Z" fill={FUR.dark} />
    </svg>
  )
}

/** The doorway has two states, one over the other: dark, and lit once the animal is home. */
export function Doghouse({ className }: { className?: string }) {
  const door = 'M44 116V84c0-14 9-23 22-23s22 9 22 23v32Z'
  return (
    <svg className={className} viewBox="0 0 132 122" aria-hidden="true">
      <path d="M22 54h88v58a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4Z" fill="#f3c98b" />
      <path d="M22 74h88M22 94h88" stroke="#dba765" strokeWidth="2.5" />
      <path d={door} fill={INK} />
      <path className="doghouse__light" d={door} fill="#ffe9a8" />
      <path d="M58 11c5-5 11-5 16 0l49 42c5 5 2 11-4 11H13c-6 0-9-6-4-11Z" fill="#e2574c" />
      <path d="M66 13L18 58" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".25" />
      <path d="M66 34c-3-5-11-3-10 3 0 4 5 7 10 11 5-4 10-7 10-11 1-6-7-8-10-3Z" fill="#fff" />
    </svg>
  )
}
