import { defineConfig } from 'vitest/config'
import { loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { PROJECT_SLUGS } from './src/content/slugs.ts'

/**
 * Injects absolute SEO tags only when VITE_SITE_URL is set, and emits
 * sitemap.xml + robots.txt at build time. Without a known domain the site
 * still works; it just skips tags that would need an absolute URL.
 */
function siteMeta(base: string): Plugin {
  const urlFor = (lang: 'en' | 'es', path: string) =>
    `${base}${lang === 'es' ? '/es' : ''}${path === '/' && lang === 'es' ? '/' : path === '/' ? '/' : path}`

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
          ? `<link rel="preload" as="image" imagesrcset="${portraits.map((f) => `/${f} ${widthOf(f)}w`).join(', ')}" imagesizes="(min-width: 900px) 31rem, 90vw" fetchpriority="high" />`
          : ''
        const seo = base
          ? [
              `<link rel="canonical" href="${base}/" />`,
              `<link rel="alternate" hreflang="en" href="${base}/" />`,
              `<link rel="alternate" hreflang="es" href="${base}/es/" />`,
              `<link rel="alternate" hreflang="x-default" href="${base}/" />`,
              `<meta property="og:url" content="${base}/" />`,
              `<meta property="og:image" content="${base}/og.jpg" />`,
              `<meta name="twitter:image" content="${base}/og.jpg" />`,
            ].join('\n    ')
          : ''
        return html.replace('<!--SITE_HEAD-->', [preload, portrait, seo].filter(Boolean).join('\n    '))
      },
    },
    generateBundle() {
      const lines = ['User-agent: *', 'Allow: /']
      if (base) {
        lines.push(`Sitemap: ${base}/sitemap.xml`)
        const paths = ['/', ...PROJECT_SLUGS.map((s) => `/work/${s}`)]
        const entries = paths
          .flatMap((p) => (['en', 'es'] as const).map((lang) => ({ p, lang })))
          .map(({ p, lang }) => {
            const alternates = (['en', 'es'] as const)
              .map(
                (l) =>
                  `    <xhtml:link rel="alternate" hreflang="${l}" href="${urlFor(l, p)}" />`,
              )
              .join('\n')
            return `  <url>\n    <loc>${urlFor(lang, p)}</loc>\n${alternates}\n  </url>`
          })
          .join('\n')
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries}\n</urlset>\n`
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml })
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${lines.join('\n')}\n` })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const base = (env.VITE_SITE_URL ?? '').trim().replace(/\/$/, '')

  return {
    plugins: [react(), siteMeta(base)],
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
