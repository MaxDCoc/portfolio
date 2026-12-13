import { lazy, Suspense } from 'react'
import { Hero } from '../components/Hero'
import { Stage } from '../components/Stage'
import { Work } from '../components/Work'
import { TrackRecord } from '../components/Record'
import { About } from '../components/About'
import { Contact } from '../components/Contact'
import { Manifesto, Marquee } from '../components/fx/Fx'
import { useI18n } from '../lib/i18n'

// Below the fold and heavy on brand icons, so it loads in its own chunk.
const Toolbox = lazy(() => import('../components/Toolbox').then((m) => ({ default: m.Toolbox })))

export function Home() {
  const { t } = useI18n()
  return (
    <>
      {/* Who he is first, then the final project, then everything else. */}
      <Hero />
      <About />
      <Manifesto parts={t.fx.manifesto} />
      <Stage />
      {/* From the final project to the rest of the work: the layers it all runs on. */}
      <Marquee words={t.fx.marquee} />
      <Work />
      <TrackRecord />
      <Suspense fallback={<div id="toolbox" style={{ minHeight: '52rem' }} aria-hidden="true" />}>
        <Toolbox />
      </Suspense>
      <Contact />
    </>
  )
}
