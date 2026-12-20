/**
 * Records the short silent clips that play on the project cards, from the real running projects.
 *
 *   npm run clips                  # every clip
 *   npm run clips -- la-fabiana    # only the ones named
 *
 * Output: src/assets/clips/<project slug>.mp4. The app finds them by name (src/lib/clips.ts).
 *
 * The page runs on a fake clock that moves one frame at a time, and each frame is a screenshot, so
 * the clip is smooth whatever the speed of the computer. Uses Microsoft Edge through
 * playwright-core. Encoding needs a full ffmpeg: on the PATH, or its location in FFMPEG.
 */
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, stat } from 'node:fs/promises'

const OUT = 'src/assets/clips'
const FFMPEG = process.env.FFMPEG ?? 'ffmpeg'
const FPS = 30

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const mix = (a, b, t) => a + (b - a) * t

/** The pointer drawn on the page: a headless browser does not paint one. */
const POINTER = `<svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 2v19l5-4.6 3.2 7.2 3.8-1.7-3.2-7H18z" fill="#111" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>`

const CLIPS = {
  /** The cost line gives its values month by month, the clients section opens, and the theme changes. */
  'la-fabiana': {
    url: 'https://dashboard-la-fabiana.vercel.app',
    viewport: { width: 440, height: 400 },
    locale: 'es-AR',
    async play(s) {
      const finance = s.page.locator('.lf-nav-item').nth(0)
      const clients = s.page.locator('.lf-nav-item').nth(1)
      const theme = s.page.locator('#lf-theme-toggle')
      // Puts the gauge's card right under the page's fixed bar.
      const gauge = 112
      await s.jump(gauge)
      await s.place(theme)
      await s.click()
      await s.hold(1)
      await s.click()
      s.roll()
      await s.hold(0.5)
      // From the middle on: in a window this narrow the chart's tooltip falls off the left edge before it.
      await s.scroll((await s.top('#line-costos')) - 122, 0.8, { x: 262, y: 262 })
      await s.move({ x: 388, y: 205 }, 1.5)
      await s.hold(0.25)
      await s.scroll(gauge, 0.7, clients)
      await s.click()
      await s.hold(0.6)
      await s.move(theme, 0.5)
      await s.click()
      await s.hold(1.1)
      await s.move(finance, 0.5)
      await s.click()
      await s.hold(0.5)
      // The last frame is the click that starts the first one, so the loop has no visible cut.
      await s.move(theme, 0.5)
    },
  },
}

/** What a clip's script can do. Every action runs for a number of seconds, drawn frame by frame. */
function stage(page, sink) {
  let rolling = false
  let frame = 0
  let at = { x: 0, y: 0 }

  async function tick() {
    const ms = Math.round(((frame + 1) * 1000) / FPS) - Math.round((frame * 1000) / FPS)
    frame++
    await page.clock.runFor(ms)
    // CSS transitions do not follow the fake clock, so they are moved by hand.
    await page.evaluate((step) => {
      for (const a of document.getAnimations()) {
        if (a.playState === 'finished') continue
        a.pause()
        const end = a.effect?.getComputedTiming().endTime
        const next = Number(a.currentTime ?? 0) + step
        if (typeof end === 'number' && next >= end) a.finish()
        else a.currentTime = next
      }
    }, ms)
    if (rolling) await sink(await page.screenshot({ type: 'png' }))
  }

  async function point(p) {
    at = p
    await page.mouse.move(p.x, p.y)
    await page.evaluate(({ x, y }) => {
      document.getElementById('clip-pointer').style.transform = `translate(${x}px, ${y}px)`
    }, p)
  }

  const centre = async (target) => {
    if (typeof target.boundingBox !== 'function') return target
    const b = await target.boundingBox()
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 }
  }

  /** Runs `draw(progress)` on every frame of `seconds`. */
  async function during(seconds, draw) {
    const n = Math.max(1, Math.round(seconds * FPS))
    for (let i = 1; i <= n; i++) {
      await draw?.(ease(i / n))
      await tick()
    }
  }

  const s = {
    page,
    frames: () => frame,
    roll: () => {
      rolling = true
      frame = 0
    },
    hold: (seconds) => during(seconds),
    place: async (target) => point(await centre(target)),
    jump: (y) => page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y),
    top: (selector) => page.evaluate((q) => document.querySelector(q).getBoundingClientRect().top + scrollY, selector),
    async move(target, seconds) {
      const from = at
      const to = await centre(target)
      await during(seconds, (t) => point({ x: mix(from.x, to.x, t), y: mix(from.y, to.y, t) }))
    },
    /** Scrolls the page; with a target, the pointer travels to it meanwhile. */
    async scroll(y, seconds, target) {
      const from = await page.evaluate(() => scrollY)
      const start = at
      const to = target && (await centre(target))
      await during(seconds, async (t) => {
        await s.jump(mix(from, y, t))
        if (to) await point({ x: mix(start.x, to.x, t), y: mix(start.y, to.y, t) })
      })
    },
    click: () => page.mouse.click(at.x, at.y),
  }
  return s
}

async function record(browser, slug, clip) {
  const context = await browser.newContext({ viewport: clip.viewport, deviceScaleFactor: 2, locale: clip.locale })
  const page = await context.newPage()
  await page.clock.install()
  await page.goto(clip.url, { waitUntil: 'networkidle' })
  await page.clock.runFor(2500)
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important;scrollbar-width:none}' })
  await page.evaluate((svg) => {
    const el = document.createElement('div')
    el.id = 'clip-pointer'
    el.style.cssText = 'position:fixed;left:-2px;top:-2px;z-index:2147483647;pointer-events:none'
    el.innerHTML = svg
    document.body.append(el)
  }, POINTER)

  const file = `${OUT}/${slug}.mp4`
  const ffmpeg = spawn(
    FFMPEG,
    ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-']
      .concat(['-an', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '25', '-pix_fmt', 'yuv420p'])
      .concat(['-movflags', '+faststart', file]),
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const done = once(ffmpeg, 'close')
  const s = stage(page, async (png) => {
    if (!ffmpeg.stdin.write(png)) await once(ffmpeg.stdin, 'drain')
  })
  await clip.play(s)
  ffmpeg.stdin.end()
  const [code] = await done
  if (code !== 0) throw new Error(`ffmpeg stopped with code ${code}`)
  await context.close()
  const { size } = await stat(file)
  console.log('clip', slug, `${(s.frames() / FPS).toFixed(1)} s`, `${Math.round(size / 1024)} KB`)
}

const wanted = process.argv.slice(2)
const unknown = wanted.filter((w) => !CLIPS[w])
if (unknown.length) throw new Error(`No clip named ${unknown.join(', ')}. There is: ${Object.keys(CLIPS).join(', ')}`)

await mkdir(OUT, { recursive: true })
const browser = await chromium.launch({ channel: 'msedge', headless: true })
for (const slug of wanted.length ? wanted : Object.keys(CLIPS)) await record(browser, slug, CLIPS[slug])
await browser.close()
