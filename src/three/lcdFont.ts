import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three'

/**
 * A 16x2 character LCD like the one in the locker, drawn from a 5x7 dot-matrix font
 * (the same layout as the common HD44780 module). Rows are written as five-bit strings.
 */
const GLYPHS: Record<string, string> = {
  A: '01110 10001 10001 11111 10001 10001 10001',
  B: '11110 10001 10001 11110 10001 10001 11110',
  C: '01110 10001 10000 10000 10000 10001 01110',
  D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111',
  F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01111',
  H: '10001 10001 10001 11111 10001 10001 10001',
  I: '01110 00100 00100 00100 00100 00100 01110',
  J: '00111 00010 00010 00010 00010 10010 01100',
  K: '10001 10010 10100 11000 10100 10010 10001',
  L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001',
  N: '10001 10001 11001 10101 10011 10001 10001',
  O: '01110 10001 10001 10001 10001 10001 01110',
  P: '11110 10001 10001 11110 10000 10000 10000',
  Q: '01110 10001 10001 10001 10101 10010 01101',
  R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110',
  T: '11111 00100 00100 00100 00100 00100 00100',
  U: '10001 10001 10001 10001 10001 10001 01110',
  V: '10001 10001 10001 10001 10001 01010 00100',
  W: '10001 10001 10001 10101 10101 10101 01010',
  X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 10001 01010 00100 00100 00100',
  Z: '11111 00001 00010 00100 01000 10000 11111',
  '0': '01110 10001 10011 10101 11001 10001 01110',
  '1': '00100 01100 00100 00100 00100 00100 01110',
  '2': '01110 10001 00001 00010 00100 01000 11111',
  '3': '11111 00010 00100 00010 00001 10001 01110',
  '4': '00010 00110 01010 10010 11111 00010 00010',
  '5': '11111 10000 11110 00001 00001 10001 01110',
  '6': '00110 01000 10000 11110 10001 10001 01110',
  '7': '11111 00001 00010 00100 01000 01000 01000',
  '8': '01110 10001 10001 01110 10001 10001 01110',
  '9': '01110 10001 10001 01111 00001 00010 01100',
  '.': '00000 00000 00000 00000 00000 01100 01100',
  ',': '00000 00000 00000 00000 01100 00100 01000',
  ':': '00000 01100 01100 00000 01100 01100 00000',
  '!': '00100 00100 00100 00100 00100 00000 00100',
  '?': '01110 10001 00001 00010 00100 00000 00100',
  '-': '00000 00000 00000 11111 00000 00000 00000',
  '+': '00000 00100 00100 11111 00100 00100 00000',
  '/': '00000 00001 00010 00100 01000 10000 00000',
  '#': '01010 01010 11111 01010 11111 01010 01010',
  '(': '00010 00100 01000 01000 01000 00100 00010',
  ')': '01000 00100 00010 00010 00010 00100 01000',
  '>': '10000 01000 00100 00010 00100 01000 10000',
  '<': '00001 00010 00100 01000 00100 00010 00001',
  '=': '00000 00000 11111 00000 11111 00000 00000',
  '*': '00000 00100 10101 01110 10101 00100 00000',
  '_': '00000 00000 00000 00000 00000 00000 11111',
  "'": '01100 00100 01000 00000 00000 00000 00000',
  '@': '01110 10001 00001 01101 10101 10101 01110',
  '&': '01100 10010 10100 01000 10101 10010 01101',
  ' ': '00000 00000 00000 00000 00000 00000 00000',
}

/** Every character the LCD can draw. Used by the tests to keep the copy displayable. */
export const LCD_CHARS = Object.keys(GLYPHS).join('')

const COLS = 16
const ROWS = 2
const PAD = 2 // dots of margin around the characters
const GRID_W = COLS * 6 - 1 + PAD * 2
const GRID_H = ROWS * 8 - 1 + PAD * 2
const CANVAS_W = 512
const CANVAS_H = 196

const BG = '#3a74c4'
const DOT_OFF = 'rgba(12, 32, 96, 0.17)'
const DOT_ON = '#f6f9ff'

export interface LcdDisplay {
  texture: CanvasTexture
  /** Sets the two lines. Characters appear one by one unless `instant` is true. */
  setLines(lines: [string, string], instant?: boolean): void
  /** Call every frame with elapsed seconds. Returns true when the texture changed. */
  update(dt: number): boolean
  dispose(): void
}

const fit = (s: string): string => s.toUpperCase().padEnd(COLS, ' ').slice(0, COLS)

export function createLcd(initial: [string, string]): LcdDisplay {
  const canvas = document.createElement('canvas')
  canvas.width = CANVAS_W
  canvas.height = CANVAS_H
  const ctx = canvas.getContext('2d')!
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.minFilter = LinearFilter
  texture.magFilter = LinearFilter
  texture.generateMipmaps = false

  const cellW = CANVAS_W / GRID_W
  const cellH = CANVAS_H / GRID_H
  const gapX = cellW * 0.16
  const gapY = cellH * 0.16

  let lines: [string, string] = [fit(initial[0]), fit(initial[1])]
  let shown = 0 // how many characters of the 32 are visible
  let drawn = -1

  const draw = (count: number) => {
    ctx.fillStyle = BG
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)
    let n = 0
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const ch = n < count ? lines[r][c] : ' '
        n++
        const rows = (GLYPHS[ch] ?? GLYPHS[' ']).split(' ')
        for (let y = 0; y < 7; y++) {
          for (let x = 0; x < 5; x++) {
            const lit = rows[y][x] === '1'
            const gx = PAD + c * 6 + x
            const gy = PAD + r * 8 + y
            ctx.fillStyle = lit ? DOT_ON : DOT_OFF
            ctx.fillRect(gx * cellW + gapX / 2, gy * cellH + gapY / 2, cellW - gapX, cellH - gapY)
          }
        }
      }
    }
    texture.needsUpdate = true
  }

  shown = COLS * ROWS
  draw(shown)
  drawn = shown

  return {
    texture,
    setLines(next, instant = false) {
      lines = [fit(next[0]), fit(next[1])]
      shown = instant ? COLS * ROWS : 0
      drawn = -1
    },
    update(dt) {
      const total = COLS * ROWS
      if (shown < total) shown = Math.min(total, shown + dt * 70)
      const count = Math.floor(shown)
      if (count === drawn) return false
      drawn = count
      draw(count)
      return true
    },
    dispose() {
      texture.dispose()
    },
  }
}
