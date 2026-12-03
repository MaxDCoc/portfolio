import { lazy, Suspense } from 'react'
import { Hero } from '../components/Hero'
import { Stage } from '../components/Stage'
import { Work } from '../components/Work'
import { TrackRecord } from '../components/Record'
import { About } from '../components/About'
import { Contact } from '../components/Contact'

// Below the fold and heavy on brand icons, so it loads in its own chunk.
const Toolbox = lazy(() => import('../components/Toolbox').then((m) => ({ default: m.Toolbox })))

export function Home() {
  return (
    <>
      {/* Who he is first, then the final project, then everything else. */}
      <Hero />
      <About />
      <Stage />
      <Work />
      <TrackRecord />
      <Suspense fallback={<div id="toolbox" style={{ minHeight: '52rem' }} aria-hidden="true" />}>
        <Toolbox />
      </Suspense>
      <Contact />
    </>
  )
}
