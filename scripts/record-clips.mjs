/**
 * Records the short silent clips that play on the project cards, from the real running projects.
 *
 *   npm run clips                  # every clip
 *   npm run clips -- la-fabiana    # only the ones named
 *   npm run clips -- --posters     # only the still of each clip, from the files already there
 *
 * What each one shows is in scripts/clips.mjs. Output: src/assets/clips/<project slug>.mp4, and its
 * last frame as <project slug>.webp, for when it does not play. The app finds them by name
 * (src/lib/clips.ts).
 *
 * The page runs on a fake clock that moves one frame at a time, and each frame is a screenshot, so
 * the clip is smooth whatever the speed of the computer. Uses Microsoft Edge through
 * playwright-core. Encoding needs a full ffmpeg: on the PATH, or its location in FFMPEG.
 *
 * A project that cannot run in a browser is cut from a screen recording instead: a `film` in the
 * folder FILMS, with a camera that moves over it. The films are too big for the repository.
 */
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, mkdtemp, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { CLIPS } from './clips.mjs'

const OUT = 'src/assets/clips'
const FFMPEG = process.env.FFMPEG ?? 'ffmpeg'
const FPS = 30

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const mix = (a, b, t) => a + (b - a) * t

/** The pointer drawn on the page: a headless browser does not paint one. */
const POINTER = `<svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 2v19l5-4.6 3.2 7.2 3.8-1.7-3.2-7H18z" fill="#111" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>`

/** On a phone's screen there is no pointer, only the mark of a finger while it touches. */
const FINGER = `<i style="position:absolute;left:-19px;top:-19px;width:40px;height:40px;border-radius:50%;background:rgb(255 255 255/.55);box-shadow:0 0 0 2px rgb(40 30 60/.35)"></i>`

/** The camera over a film at second `t`: between two keys it glides, outside them it rests. */
function cameraAt(keys, t) {
  const next = keys.findIndex((k) => k.t > t)
  if (next === 0) return keys[0]
  if (next === -1) return keys[keys.length - 1]
  const [a, b] = [keys[next - 1], keys[next]]
  const p = ease((t - a.t) / (b.t - a.t))
  return { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), w: mix(a.w, b.w, p) }
}

/** Plays the shots of a film through the camera, one screenshot per frame. */
async function shoot(page, clip, sink) {
  const source = join(process.env.FILMS ?? '.', clip.film)
  const dir = await mkdtemp(join(tmpdir(), 'film-'))
  let count = 0
  try {
    await once(spawn(FFMPEG, ['-v', 'error', '-i', source, '-r', String(FPS), '-q:v', '1', join(dir, '%05d.jpg')], { stdio: 'inherit' }), 'close')
    const total = (await readdir(dir)).length
    if (!total) throw new Error(`No frames in ${source}. Is FILMS set to its folder?`)
    const stand = join(dir, 'film.html')
    await writeFile(stand, '<style>body{margin:0;overflow:hidden}img{position:absolute;left:0;top:0;transform-origin:0 0}</style><img>')
    await page.goto(pathToFileURL(stand).href)
    for (const shot of clip.shots) {
      const n = Math.round(((shot.to - shot.from) / shot.speed) * FPS)
      for (let i = 0; i < n; i++) {
        const t = shot.from + (i / FPS) * shot.speed
        const file = String(Math.min(total, Math.round(t * FPS) + 1)).padStart(5, '0')
        await page.evaluate(
          async ({ src, cam, width }) => {
            const img = document.querySelector('img')
            img.src = src
            await img.decode()
            img.style.transform = `scale(${width / cam.w}) translate(${-cam.x}px, ${-cam.y}px)`
          },
          { src: pathToFileURL(join(dir, `${file}.jpg`)).href, cam: cameraAt(shot.camera, t), width: clip.viewport.width },
        )
        await sink(await page.screenshot({ type: 'png' }))
        count++
      }
    }
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
  return count
}

/** What a clip's script can do. Every action runs for a number of seconds, drawn frame by frame. */
function stage(page, sink, frameArea, touch) {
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
        // A library that starts its animations by the fake clock leaves them before their own beginning.
        const next = Math.max(0, Number(a.currentTime ?? 0)) + step
        if (typeof end === 'number' && next >= end) a.finish()
        else a.currentTime = next
      }
    }, ms)
    if (rolling) await sink(await page.screenshot({ type: 'png', clip: frameArea }))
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
    /** A finger: its mark comes in, touches and leaves. For the clips of a phone's screen. */
    async tap(target) {
      const mark = (opacity, scale) =>
        page.evaluate(([o, k]) => Object.assign(document.querySelector('#clip-pointer i').style, { opacity: o, transform: `scale(${k})` }), [opacity, scale])
      await point(await centre(target))
      await during(0.22, (t) => mark(t, 1.5 - 0.5 * t))
      await s.click()
      await during(0.2, (t) => mark(1 - t, 1 + 0.2 * t))
    },
    /** Scrolls the part of the page that holds `target`, when it has its own scroll. */
    async glide(target, y, seconds) {
      const box = await target.evaluateHandle((el) => {
        while (el.parentElement && !/auto|scroll/.test(getComputedStyle(el).overflowY)) el = el.parentElement
        return el
      })
      const from = await box.evaluate((el) => el.scrollTop)
      await during(seconds, (t) => box.evaluate((el, v) => void (el.scrollTop = v), mix(from, y, t)))
    },
    /** After going to another page of the project: the pointer is drawn again. */
    dress: () => dress(page, touch),
    /** Waits for the real world (a server, a worker) without drawing: in the clip it takes no time. */
    async until(selector) {
      for (let waited = 0; !(await page.$(selector)); waited += 250) {
        if (waited > 120_000) throw new Error(`Waited two minutes for ${selector}`)
        await new Promise((r) => setTimeout(r, 250))
        await page.clock.runFor(250)
      }
    },
  }
  return s
}

/** Draws the pointer on the page, and leaves out what a video does not need. */
async function dress(page, touch) {
  await page.addStyleTag({ content: 'html{scroll-behavior:auto!important;scrollbar-width:none;overflow-anchor:none}' })
  await page.evaluate((mark) => {
    const el = document.createElement('div')
    el.id = 'clip-pointer'
    el.style.cssText = 'position:fixed;left:-2px;top:-2px;z-index:2147483647;pointer-events:none'
    el.innerHTML = mark
    document.body.append(el)
  }, touch ? FINGER : POINTER)
}

/** Opens the running project with its clock stopped and the pointer drawn on it. */
async function open(page, clip) {
  await page.clock.install()
  await page.goto(clip.url, { waitUntil: clip.ready ?? 'networkidle' })
  await page.clock.runFor(2500)
  // From here on the time of the page moves only with the frames.
  await page.clock.pauseAt(Date.now() + 4000)
  await dress(page, clip.touch)
}

async function poster(slug) {
  const from = ['-v', 'error', '-y', '-sseof', '-0.2', '-i', `${OUT}/${slug}.mp4`]
  const args = [...from, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80', `${OUT}/${slug}.webp`]
  const [code] = await once(spawn(FFMPEG, args, { stdio: 'inherit' }), 'close')
  if (code !== 0) throw new Error(`ffmpeg stopped with code ${code}`)
}

async function record(browser, slug, clip) {
  // `skip` leaves out that many pixels at the top: a fixed bar would take the part of a card that shows.
  // `below` does the same at the bottom.
  const { width, height } = clip.viewport
  const { skip = 0, below = 0 } = clip
  const context = await browser.newContext({ viewport: { width, height: height + skip + below }, deviceScaleFactor: 2, locale: clip.locale, colorScheme: clip.scheme })
  if (clip.storage) await context.addInitScript((items) => Object.entries(items).forEach(([k, v]) => localStorage.setItem(k, v)), clip.storage)
  const page = await context.newPage()
  if (clip.before) await clip.before(page)
  if (!clip.film) await open(page, clip)

  const file = `${OUT}/${slug}.mp4`
  const ffmpeg = spawn(
    FFMPEG,
    ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-']
      .concat(['-an', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', String(clip.crf ?? 25), '-pix_fmt', 'yuv420p'])
      .concat(['-movflags', '+faststart', file]),
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const done = once(ffmpeg, 'close')
  const sink = async (png) => {
    if (!ffmpeg.stdin.write(png)) await once(ffmpeg.stdin, 'drain')
  }
  let frames
  if (clip.film) frames = await shoot(page, clip, sink)
  else {
    const s = stage(page, sink, { x: 0, y: skip, width, height }, clip.touch)
    await clip.play(s)
    frames = s.frames()
  }
  ffmpeg.stdin.end()
  const [code] = await done
  if (code !== 0) throw new Error(`ffmpeg stopped with code ${code}`)
  await context.close()
  await poster(slug)
  const { size } = await stat(file)
  console.log('clip', slug, `${(frames / FPS).toFixed(1)} s`, `${Math.round(size / 1024)} KB`)
}

const onlyPosters = process.argv.includes('--posters')
const wanted = process.argv.slice(2).filter((w) => w !== '--posters')
const unknown = wanted.filter((w) => !CLIPS[w])
if (unknown.length) throw new Error(`No clip named ${unknown.join(', ')}. There is: ${Object.keys(CLIPS).join(', ')}`)

await mkdir(OUT, { recursive: true })
for (const slug of wanted.length ? wanted : Object.keys(CLIPS)) {
  const clip = CLIPS[slug]
  if (onlyPosters) {
    await poster(slug)
    continue
  }
  // The language of the browser itself sets how it writes the dates of a form.
  const browser = await chromium.launch({ channel: 'msedge', headless: true, args: clip.locale ? [`--lang=${clip.locale}`] : [] })
  await record(browser, slug, clip)
  await browser.close()
}
