import { defineConfig } from 'vitest/config'
import { loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { PROJECT_SLUGS } from './src/content/slugs.ts'
import { PROJECTS } from './src/content/projects.ts'
import { UI } from './src/content/ui.ts'
import { logoSvg } from './src/lib/logo.ts'

type Lang = 'en' | 'es'
const LANGS: readonly Lang[] = ['en', 'es']

/** "/" or "/work/<slug>" in the given language, the same shape the client router uses. */
const pathFor = (lang: Lang, path: string) => (lang === 'es' ? (path === '/' ? '/es/' : `/es${path}`) : path)

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const SEO_OPEN = '<!--seo-->'
const SEO_CLOSE = '<!--/seo-->'

/** Canonical, hreflang and absolute social tags for one page. They need the public domain. */
function seoTags(base: string, lang: Lang, path: string): string {
  if (!base) return ''
  const url = (l: Lang) => `${base}${pathFor(l, path)}`
  return [
    `<link rel="canonical" href="${url(lang)}" />`,
    `<link rel="alternate" hreflang="en" href="${url('en')}" />`,
    `<link rel="alternate" hreflang="es" href="${url('es')}" />`,
    `<link rel="alternate" hreflang="x-default" href="${url('en')}" />`,
    `<meta property="og:url" content="${url(lang)}" />`,
    `<meta property="og:image" content="${base}/og.jpg" />`,
    `<meta name="twitter:image" content="${base}/og.jpg" />`,
  ].join('\n    ')
}

/**
 * Preloads for the first paint, plus absolute SEO tags when VITE_SITE_URL is set, and
 * sitemap.xml + robots.txt at build time. Without a known domain the site still works;
 * it just skips the tags that would need an absolute URL.
 */
function siteMeta(base: string): Plugin {
  return {
    name: 'site-meta',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        // Preload the main text font so the headline never waits on it (build only: dev has no hashed files).
        const font = ctx.bundle && Object.keys(ctx.bundle).find((f) => /bricolage-grotesque-latin-standard-normal-.*\.woff2$/.test(f))
        const preload = font ? `<link rel="preload" href="/${font}" as="font" type="font/woff2" crossorigin />` : ''
        // The hero portrait is the largest paint, but a single-page app only finds it after the JS runs.
        // Same srcset and sizes as the <img> in Hero.tsx, so the browser reuses this request.
        const widthOf = (f: string) => Number(/portrait-(\d+)-/.exec(f)?.[1] ?? 0)
        const portraits = ctx.bundle
          ? Object.keys(ctx.bundle)
              .filter((f) => /portrait-\d+-.*\.webp$/.test(f))
              .sort((a, b) => widthOf(a) - widthOf(b))
          : []
        const portrait = portraits.length
          ? `<link rel="preload" as="image" imagesrcset="${portraits.map((f) => `/${f} ${widthOf(f)}w`).join(', ')}" imagesizes="(min-width: 900px) 35rem, 90vw" fetchpriority="high" />`
          : ''
        const seo = `${SEO_OPEN}${seoTags(base, 'en', '/')}${SEO_CLOSE}`
        const withHead = html.replace('<!--SITE_HEAD-->', [preload, portrait, seo].filter(Boolean).join('\n    '))
        // The structured data can name the site and its picture once the domain is known.
        return base ? withHead.replace('"sameAs":', `"url": "${base}/",\n        "image": "${base}/og.jpg",\n        "sameAs":`) : withHead
      },
    },
    generateBundle() {
      const lines = ['User-agent: *', 'Allow: /']
      if (base) {
        lines.push(`Sitemap: ${base}/sitemap.xml`)
        const paths = ['/', ...PROJECT_SLUGS.map((s) => `/work/${s}`)]
        const entries = paths
          .flatMap((p) => LANGS.map((lang) => ({ p, lang })))
          .map(({ p, lang }) => {
            const alternates = LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${base}${pathFor(l, p)}" />`).join('\n')
            return `  <url>\n    <loc>${base}${pathFor(lang, p)}</loc>\n${alternates}\n  </url>`
          })
          .join('\n')
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries}\n</urlset>\n`
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml })
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${lines.join('\n')}\n` })
    },
  }
}

interface Page {
  lang: Lang
  path: string
  title: string
  description: string
}

/** Every address the router knows, with the same title and description the app sets at runtime. */
function allPages(): Page[] {
  return LANGS.flatMap((lang) => [
    { lang, path: '/', title: UI[lang].meta.title, description: UI[lang].meta.description },
    ...PROJECT_SLUGS.map((slug) => ({
      lang,
      path: `/work/${slug}`,
      title: `${PROJECTS[slug].title[lang]} | Maximiliano Cocito`,
      description: PROJECTS[slug].tagline[lang],
    })),
  ])
}

function renderPage(html: string, base: string, page: Page): string {
  const setMeta = (source: string, attr: 'name' | 'property', key: string, value: string) =>
    source.replace(new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`), (_m, open: string, close: string) => open + escapeHtml(value) + close)

  let out = html
    .replace(/<html lang="[^"]*"/, () => `<html lang="${page.lang}"`)
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeHtml(page.title)}</title>`)
  out = setMeta(out, 'name', 'description', page.description)
  out = setMeta(out, 'property', 'og:title', page.title)
  out = setMeta(out, 'property', 'og:description', page.description)
  out = setMeta(out, 'name', 'twitter:title', page.title)
  out = setMeta(out, 'name', 'twitter:description', page.description)
  out = setMeta(out, 'property', 'og:locale', page.lang === 'es' ? 'es_AR' : 'en_US')
  out = setMeta(out, 'property', 'og:locale:alternate', page.lang === 'es' ? 'en_US' : 'es_AR')

  const start = out.indexOf(SEO_OPEN)
  const end = out.indexOf(SEO_CLOSE)
  if (start !== -1 && end !== -1) out = out.slice(0, start) + SEO_OPEN + seoTags(base, page.lang, page.path) + out.slice(end)
  return out
}

/**
 * Writes the HTML for every address after the build: /es/, /work/<slug> and /es/work/<slug>.
 * The app is the same single-page bundle everywhere; only the head changes. A link shared on
 * WhatsApp or LinkedIn, and a crawler that does not run JavaScript, then see the right title,
 * description and language for that page instead of the home page's.
 */
/**
 * Serves and emits /favicon.svg from src/lib/logo.ts, the same geometry the nav draws, so the tab
 * icon can never drift from the logo. The favicon is the letterless star: three letters do not
 * read at 16 px.
 */
function favicon(): Plugin {
  const svg = logoSvg('mark', 'fav') + '\n'
  return {
    name: 'favicon',
    configureServer(server) {
      server.middlewares.use('/favicon.svg', (_req, res) => {
        res.setHeader('Content-Type', 'image/svg+xml')
        res.end(svg)
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'favicon.svg', source: svg })
    },
  }
}

function routePages(base: string): Plugin {
  let outDir = 'dist'
  return {
    name: 'route-pages',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      let html: string
      try {
        html = await readFile(resolve(outDir, 'index.html'), 'utf8')
      } catch {
        return // the build failed before writing index.html: nothing to copy
      }
      for (const page of allPages()) {
        if (page.lang === 'en' && page.path === '/') continue // index.html itself
        const rel = pathFor(page.lang, page.path).replace(/^\/|\/$/g, '') // "es", "work/faro", "es/work/faro"
        // Hosts disagree on which file answers "/work/faro": some want the folder's index.html, others
        // (Vite's own preview server among them) want "faro.html". Writing both costs a few kilobytes.
        const files = page.path === '/' ? [`${rel}/index.html`] : [`${rel}/index.html`, `${rel}.html`]
        const body = renderPage(html, base, page)
        for (const name of files) {
          const file = resolve(outDir, name)
          await mkdir(dirname(file), { recursive: true })
          await writeFile(file, body)
        }
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const base = (env.VITE_SITE_URL ?? '').trim().replace(/\/$/, '')

  return {
    plugins: [react(), siteMeta(base), routePages(base), favicon()],
    build: {
      target: 'es2022',
      sourcemap: false,
      chunkSizeWarningLimit: 800,
    },
    test: {
      environment: 'node',
      include: ['tests/**/*.test.ts'],
    },
  }
})
