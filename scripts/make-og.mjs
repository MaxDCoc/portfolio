/**
 * Builds the social share image (public/og.jpg, 1200x630) with the site's own font and the
 * same composition as the hero: the portrait standing on an orange locker door. No system
 * fonts involved, so it looks the same on any machine.
 *
 *   npm run og
 */
import { chromium } from 'playwright-core'
import { readFile, readdir, writeFile, mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'

const fontDir = 'node_modules/@fontsource-variable/bricolage-grotesque/files'
const fontFile = (await readdir(fontDir)).find((f) => f.endsWith('latin-standard-normal.woff2'))
if (!fontFile) throw new Error('Bricolage Grotesque latin file not found')
const dotDir = 'node_modules/@fontsource-variable/doto/files'
const dotFile = (await readdir(dotDir)).find((f) => f.endsWith('latin-full-normal.woff2'))

const portrait = (await sharp('src/assets/shots/portrait-1024.webp').resize({ width: 460 }).png().toBuffer()).toString('base64')

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  @font-face { font-family: 'Bricolage'; src: url('${pathToFileURL(join(fontDir, fontFile)).href}') format('woff2'); font-weight: 200 800; font-stretch: 75% 100%; }
  ${dotFile ? `@font-face { font-family: 'Doto'; src: url('${pathToFileURL(join(dotDir, dotFile)).href}') format('woff2'); font-weight: 100 900; }` : ''}
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; background: #0c0d11; color: #edeef1; font-family: 'Bricolage', sans-serif; overflow: hidden; position: relative; }
  .spot { position: absolute; inset: 0; background: radial-gradient(52% 80% at 76% 55%, #181a21, transparent 72%); }
  .door { position: absolute; right: 72px; bottom: 0; width: 460px; height: 372px; border-radius: 28px 28px 0 0; background: #ff8719; }
  .handle { position: absolute; right: 32px; top: 120px; width: 10px; height: 70px; border-radius: 5px; background: #a5560f; }
  img { position: absolute; right: 72px; bottom: 0; width: 460px; filter: drop-shadow(0 24px 30px rgba(0,0,0,.45)); }
  .copy { position: absolute; left: 64px; top: 64px; bottom: 64px; width: 600px; display: flex; flex-direction: column; justify-content: space-between; }
  .role { font-size: 30px; font-weight: 640; color: #ff9b45; }
  h1 { font-size: 150px; line-height: .86; font-weight: 800; font-variation-settings: 'wdth' 75; letter-spacing: -0.03em; }
  .sub { font-size: 30px; line-height: 1.25; color: #a3a9b5; max-width: 470px; }
  .badge { font-family: 'Doto', monospace; font-weight: 800; font-size: 30px; color: #ff8719; letter-spacing: .02em; margin-bottom: 10px; white-space: nowrap; }
</style></head><body>
  <div class="spot"></div>
  <div class="door"><i class="handle"></i></div>
  <img src="data:image/png;base64,${portrait}" alt="">
  <div class="copy">
    <p class="role">Full stack and embedded engineer</p>
    <h1>Maximiliano<br>Cocito</h1>
    <div>
      <p class="badge">2nd, Huawei ICT Global Final</p>
      <p class="sub">NestJS, React Native, ESP32 and data pipelines.</p>
    </div>
  </div>
</body></html>`

const dir = await mkdtemp(join(tmpdir(), 'og-'))
const file = join(dir, 'og.html')
await writeFile(file, html)

const browser = await chromium.launch({ channel: 'msedge', headless: true })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await page.goto(pathToFileURL(file).href, { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(400)
const png = await page.screenshot({ type: 'png' })
await browser.close()

await sharp(png).jpeg({ quality: 88, mozjpeg: true }).toFile('public/og.jpg')
console.log('public/og.jpg written', (await readFile('public/og.jpg')).length, 'bytes')
