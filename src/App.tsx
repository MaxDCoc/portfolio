import { lazy, Suspense, useEffect } from 'react'
import { RouterProvider, useRouter } from './lib/router'
import { I18nProvider, useI18n } from './lib/i18n'
import { ThemeProvider } from './lib/theme'
import { startSmooth, stopSmooth } from './lib/smooth'
import { PaletteProvider } from './components/CommandPalette'
import { Nav } from './components/Nav'
import { Footer } from './components/Contact'
import { Toaster } from './components/Toaster'
import { TopRing } from './components/fx/Fx'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'

const CaseStudy = lazy(() => import('./pages/CaseStudy').then((m) => ({ default: m.CaseStudy })))

function Shell() {
  const { route } = useRouter()
  const { t } = useI18n()

  useEffect(() => {
    startSmooth()
    return () => stopSmooth()
  }, [])

  const key = route.name === 'case' ? `case-${route.slug}` : route.name

  return (
    <>
      <a href="#main" className="skip-link">
        {t.a11y.skip}
      </a>
      <Nav />
      <main id="main" key={key}>
        {route.name === 'home' && <Home />}
        {route.name === 'case' && (
          <Suspense fallback={<div style={{ minHeight: '100svh' }} aria-hidden="true" />}>
            <CaseStudy slug={route.slug} />
          </Suspense>
        )}
        {route.name === 'notfound' && <NotFound />}
      </main>
      <Footer />
      <TopRing label={t.footer.top} />
      <Toaster />
    </>
  )
}

export function App() {
  return (
    <ThemeProvider>
      <RouterProvider>
        <I18nProvider>
          <PaletteProvider>
            <Shell />
          </PaletteProvider>
        </I18nProvider>
      </RouterProvider>
    </ThemeProvider>
  )
}
