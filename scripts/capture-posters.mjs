/**
 * Captures the real 3D scene as transparent posters, so the image shown while WebGL loads
 * (and in the no-WebGL fallback) is pixel-identical to the live canvas.
 *
 *   npm run dev          # in one terminal
 *   npm run posters      # in another
 *
 * Output (src/assets/shots): poster-{landscape,portrait}-{dark,light}.webp and locker-card.webp.
 * Uses Microsoft Edge through playwright-core, so no browser download is needed.
 */
import { chromium } from 'playwright-core'
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:5173'
const OUT = 'src/assets/shots'
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})

const HIDE = `
  html, body, .stage__pin::before { background: transparent !important; }
  body::after, .nav, .nav__sentinel, .stage__name, .stage__flow, .stage__hint, .stage__bar,
  .stage__rail, .skip-link, .stage__poster, .toast { display: none !important; }
`

async function capture({ theme, width, height }) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1.5,
    colorScheme: theme,
  })
  await context.addInitScript((t) => {
    try {
      localStorage.setItem('theme', t)
      localStorage.setItem('lang', 'en')
    } catch {
      /* ignore */
    }
  }, theme)
  const page = await context.newPage()
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  await page.waitForSelector('.stage[data-status="ready"]', { timeout: 45000 })
  await page.waitForTimeout(4200) // let the assemble animation and the LCD typing finish
  await page.addStyleTag({ content: HIDE })
  await page.waitForTimeout(400)
  const png = await page.locator('.stage__gl').screenshot({ omitBackground: true, type: 'png' })
  await context.close()
  return png
}

const sizes = {
  landscape: { width: 1440, height: 900, out: 1600 },
  portrait: { width: 430, height: 900, out: 800 },
}

let cardSource
for (const [orientation, size] of Object.entries(sizes)) {
  for (const theme of ['dark', 'light']) {
    const png = await capture({ theme, width: size.width, height: size.height })
    const file = `${OUT}/poster-${orientation}-${theme}-${size.out}.webp`
    await sharp(png).resize({ width: size.out }).webp({ quality: 86, alphaQuality: 92, effort: 5 }).toFile(file)
    console.log('poster', orientation, theme)
    if (orientation === 'landscape' && theme === 'dark') cardSource = png
  }
}

// A tight, square crop of the locker for the case-study card.
const trimmed = await sharp(cardSource).trim({ threshold: 6 }).toBuffer({ resolveWithObject: true })
const side = Math.max(trimmed.info.width, trimmed.info.height)
const pad = Math.round(side * 0.04)
const box = side + pad * 2
await sharp(trimmed.data)
  .extend({
    top: Math.floor((box - trimmed.info.height) / 2),
    bottom: Math.ceil((box - trimmed.info.height) / 2),
    left: Math.floor((box - trimmed.info.width) / 2),
    right: Math.ceil((box - trimmed.info.width) / 2),
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .resize({ width: 1000 })
  .webp({ quality: 88, alphaQuality: 92, effort: 5 })
  .toFile(`${OUT}/locker-card-1000.webp`)
console.log('locker-card', box + 'x' + box)

await browser.close()
