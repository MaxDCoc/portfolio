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
]

for (const job of jobs) {
  const open = () => (job.extract ? sharp(job.src).extract(job.extract) : sharp(job.src))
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

// Portrait cutout: clean the faint haze the background remover left around the hair,
// then export with alpha. Levels: below 28 is background, above 235 is fully opaque.
{
  const { data, info } = await sharp('assets-src/portrait-cutout.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let i = 3; i < data.length; i += 4) {
    const a = data[i]
    data[i] = a < 28 ? 0 : a > 235 ? 255 : Math.round(((a - 28) / (235 - 28)) * 255)
  }
  for (const w of [640, 1024]) {
    await sharp(data, { raw: info })
      .resize({ width: Math.min(w, info.width), kernel: 'lanczos3' })
      .webp({ quality: 90, alphaQuality: 95, effort: 5 })
      .toFile(`${OUT}/portrait-${w}.webp`)
  }
  console.log('portrait', info.width + 'x' + info.height)
}
