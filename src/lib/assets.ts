/**
 * Optimized images produced by `npm run assets` (scripts/optimize-assets.mjs).
 * Files are named <name>-<width>.webp; each name becomes one responsive image.
 */
const urls = import.meta.glob('../assets/shots/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<
  string,
  string
>

/** Intrinsic size of each source, used to reserve space and avoid layout shift. */
const SIZE: Record<string, [number, number]> = {
  fabiana: [1440, 900],
  'climax-desktop': [1440, 900],
  'climax-mobile': [430, 900],
  'michicho-desktop': [1440, 900],
  'michicho-mobile': [430, 900],
  'eden-desktop': [1440, 900],
  'eden-mobile': [430, 900],
  'eike-desktop': [1440, 900],
  'eike-mobile': [430, 900],
  'cuentas-desktop': [1440, 900],
  'cuentas-mobile': [430, 900],
  'cheprecio-home': [430, 900],
  'cheprecio-where': [430, 900],
  'cheprecio-verdict': [430, 900],
  'lockit-home': [430, 900],
  'lockit-packages': [430, 900],
  'lockit-code': [430, 900],
  'lockit-login': [430, 900],
  voltcare: [1530, 856],
  'faro-dark': [799, 1030],
  'faro-light': [800, 1016],
  'faro-mobile': [780, 1632],
  'flota-n8n': [800, 563],
  'flota-mail': [800, 600],
  portrait: [1, 1],
  'me-medal': [648, 810],
  'me-inaria': [719, 899],
  'me-shenzhen': [740, 925],
  'huawei-team': [1200, 800],
  'huawei-ceremony': [1200, 900],
  'huawei-medal': [960, 1200],
  'inaria-speech': [960, 1120],
  'inaria-group': [1200, 674],
  'inaria-trophy': [960, 1200],
  'conaiisi-talk': [1200, 675],
  'conaiisi-susi': [1200, 765],
  'rally-team': [1200, 900],
  'rally-award': [705, 800],
  'locker-card': [1, 1],
  'poster-landscape-dark': [1600, 1000],
  'poster-landscape-light': [1600, 1000],
  'poster-portrait-dark': [800, 1674],
  'poster-portrait-light': [800, 1674],
}

export interface Img {
  src: string
  srcSet: string
  width: number
  height: number
}

export function shot(name: string): Img | undefined {
  const re = new RegExp(`/${name}-(\\d+)\\.webp$`)
  const found: { w: number; url: string }[] = []
  for (const [path, url] of Object.entries(urls)) {
    const m = re.exec(path)
    if (m) found.push({ w: Number(m[1]), url })
  }
  if (!found.length) return undefined
  found.sort((a, b) => a.w - b.w)
  const [width, height] = SIZE[name] ?? [4, 3]
  return {
    src: found[found.length - 1].url,
    srcSet: found.map((f) => `${f.url} ${f.w}w`).join(', '),
    width,
    height,
  }
}
