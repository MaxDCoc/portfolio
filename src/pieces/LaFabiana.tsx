import { ArrowSquareOut } from '@phosphor-icons/react'
import { LA_FABIANA } from '../content/pieces'
import { PROJECTS } from '../content/projects'
import { Hotspots } from '../components/Hotspots'
import { useI18n } from '../lib/i18n'
import { PieceFrame } from './PieceFrame'

const LIVE = PROJECTS['la-fabiana'].links.find((l) => l.kind === 'live')?.href

export default function LaFabiana() {
  const { pick } = useI18n()
  return (
    <PieceFrame instruction={LA_FABIANA.instruction} className="piece--image">
      <Hotspots image="fabiana" alt={LA_FABIANA.alt} spots={LA_FABIANA.spots} />
      {LIVE && (
        <a className="piece-btn piece__live" href={LIVE} target="_blank" rel="noreferrer">
          {pick(LA_FABIANA.live)}
          <ArrowSquareOut size={16} weight="bold" aria-hidden="true" />
        </a>
      )}
    </PieceFrame>
  )
}
