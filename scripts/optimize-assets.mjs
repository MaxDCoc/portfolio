/**
 * Turns raw captures from assets-src/ into optimized WebP files in src/assets/shots/.
 *
 *   npm run assets
 *
 * Each job lists the widths to emit (never upscaled). The app picks them up with
 * import.meta.glob in src/lib/assets.ts, so adding a job here is all it takes.
 */
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const OUT = 'src/assets/shots'
await mkdir(OUT, { recursive: true })

const jobs = [
  { out: 'fabiana', src: 'assets-src/shots/d-fabiana.png', widths: [900, 1800] },
  { out: 'climax-desktop', src: 'assets-src/shots/d-climax.png', widths: [900, 1800] },
  { out: 'climax-mobile', src: 'assets-src/shots/m-climax-login.png', widths: [430, 860] },
  { out: 'michicho-desktop', src: 'assets-src/shots/d-michicho.png', widths: [900, 1800] },
  { out: 'michicho-mobile', src: 'assets-src/shots/m-michicho.png', widths: [430, 860] },
  { out: 'eden-desktop', src: 'assets-src/shots/d-eden.png', widths: [900, 1800] },
  { out: 'eden-mobile', src: 'assets-src/shots/m-eden.png', widths: [430, 860] },
  { out: 'eike-desktop', src: 'assets-src/shots/d-eike.png', widths: [900, 1800] },
  { out: 'eike-mobile', src: 'assets-src/shots/m-eike.png', widths: [430, 860] },
  { out: 'cuentas-desktop', src: 'assets-src/shots/d-cuentas.png', widths: [900, 1800] },
  { out: 'cuentas-mobile', src: 'assets-src/shots/m-cuentas.png', widths: [430, 860] },
  { out: 'cheprecio-home', src: 'assets-src/shots/m-cheprecio-home.png', widths: [430, 860] },
  { out: 'cheprecio-where', src: 'assets-src/shots/m-cheprecio-where.png', widths: [430, 860] },
  { out: 'cheprecio-verdict', src: 'assets-src/shots/m-cheprecio-verdict.png', widths: [430, 860] },
  { out: 'lockit-home', src: 'assets-src/shots/m-lockit-home.png', widths: [430, 860] },
  { out: 'lockit-packages', src: 'assets-src/shots/m-lockit-paquetes.png', widths: [430, 860] },
  { out: 'lockit-code', src: 'assets-src/shots/m-lockit-codigo.png', widths: [430, 860] },
  { out: 'lockit-login', src: 'assets-src/shots/m-lockit-login.png', widths: [430, 860] },
  { out: 'voltcare', src: 'assets-src/shots/_volt-500.png', widths: [800, 1530] },
  // Copied as they are from the public repos (faro/docs/screenshots, flota-ops/docs/capturas).
  { out: 'faro-dark', src: 'assets-src/shots/d-faro-dark.jpg', widths: [799] },
  { out: 'faro-light', src: 'assets-src/shots/d-faro-light.jpg', widths: [800] },
  // The phone capture is a full page: keep the first screen only.
  { out: 'faro-mobile', src: 'assets-src/shots/m-faro.jpg', widths: [430, 780], extract: { left: 0, top: 0, width: 780, height: 1632 } },
  // The top strip of the n8n editor is a product announcement, not part of the workflow.
  { out: 'flota-n8n', src: 'assets-src/shots/d-flota-n8n.jpg', widths: [800], extract: { left: 0, top: 37, width: 800, height: 563 } },
  { out: 'flota-mail', src: 'assets-src/shots/d-flota-mail.jpg', widths: [800] },

  // Photos of the events. assets-src/photos stays out of git; `hide` blurs the QR codes of the badges
  // and the name of a person on a video call.
  // The hero: 4:5, like its frame. The selfie came mirrored, so the medal read backwards.
  { out: 'me-medal', src: 'assets-src/photos/per2.jpeg', widths: [480, 648], extract: { left: 0, top: 150, width: 648, height: 810 }, flop: true },
  { out: 'me-inaria', src: 'assets-src/photos/ina4.jpeg', widths: [480, 719], extract: { left: 420, top: 0, width: 719, height: 899 } },
  { out: 'me-shenzhen', src: 'assets-src/photos/hgl2.jpeg', widths: [480, 740], extract: { left: 684, top: 0, width: 740, height: 925 } },
  // The folders of the track record.
  { out: 'huawei-team', src: 'assets-src/photos/hgl1.jpeg', widths: [640, 1200] },
  { out: 'huawei-ceremony', src: 'assets-src/photos/hgl5.jpeg', widths: [640, 1200], extract: { left: 60, top: 90, width: 1260, height: 945 }, hide: [[474, 766, 42, 42], [782, 766, 42, 42]] },
  { out: 'huawei-medal', src: 'assets-src/photos/hgl6.jpeg', widths: [480, 960], extract: { left: 0, top: 130, width: 3120, height: 3900 } },
  { out: 'inaria-speech', src: 'assets-src/photos/ina2.jpeg', widths: [480, 960], extract: { left: 60, top: 160, width: 1080, height: 1260 } },
  { out: 'inaria-group', src: 'assets-src/photos/ina3.jpeg', widths: [640, 1200] },
  { out: 'inaria-trophy', src: 'assets-src/photos/ina8.png', widths: [480, 960], extract: { left: 0, top: 350, width: 2715, height: 3394 } },
  { out: 'conaiisi-talk', src: 'assets-src/photos/con3.jpeg', widths: [640, 1200], hide: [[946, 188, 128, 40]] },
  { out: 'conaiisi-susi', src: 'assets-src/photos/con2.jpeg', widths: [640, 1200], extract: { left: 0, top: 180, width: 1600, height: 1020 }, hide: [[664, 432, 108, 34]] },
  { out: 'rally-team', src: 'assets-src/photos/ral2.jpeg', widths: [640, 1200] },
  { out: 'rally-award', src: 'assets-src/photos/ral3.jpeg', widths: [480, 705], extract: { left: 0, top: 130, width: 705, height: 800 } },
]

/** The photo with the areas of `hide` blurred beyond reading. Coordinates are those of the original. */
async function blurred(src, areas) {
  const patches = await Promise.all(
    areas.map(async ([left, top, width, height]) => ({
      input: await sharp(await sharp(src).extract({ left, top, width, height }).png().toBuffer()).blur(9).png().toBuffer(),
      left,
      top,
    })),
  )
  return sharp(src).composite(patches).png().toBuffer()
}

// `npm run assets -- huawei` redoes only the images whose name contains "huawei".
const only = process.argv[2]

for (const job of jobs) {
  if (only && !job.out.includes(only)) continue
  const source = job.hide ? await blurred(job.src, job.hide) : job.src
  const open = () => {
    const image = job.extract ? sharp(source).extract(job.extract) : sharp(source)
    return job.flop ? image.flop() : image
  }
  const sourceWidth = job.extract?.width ?? (await sharp(job.src).metadata()).width
  const widths = [...new Set(job.widths.map((w) => Math.min(w, sourceWidth)))]
  for (const w of widths) {
    await open()
      .resize({ width: w, kernel: 'lanczos3' })
      .webp({ quality: job.quality ?? 82, effort: 5 })
      .toFile(`${OUT}/${job.out}-${w}.webp`)
  }
  console.log('shot', job.out, widths.join(', '))
}

// The portrait, already cut out of its wall with a clean edge, exported with its transparency.
if (!only || 'portrait'.includes(only)) {
  const { width } = await sharp('assets-src/portrait-cutout.png').metadata()
  for (const w of [640, 1024]) {
    await sharp('assets-src/portrait-cutout.png')
      .resize({ width: Math.min(w, width), kernel: 'lanczos3' })
      .webp({ quality: 88, alphaQuality: 95, effort: 5 })
      .toFile(`${OUT}/portrait-${w}.webp`)
  }
  console.log('portrait', width)
}
