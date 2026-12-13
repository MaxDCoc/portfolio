import { VOLTCARE } from '../content/pieces'
import { Hotspots } from '../components/Hotspots'
import { PieceFrame } from './PieceFrame'

export default function VoltCare() {
  return (
    <PieceFrame instruction={VOLTCARE.instruction} className="piece--image">
      <Hotspots image="voltcare" alt={VOLTCARE.alt} spots={VOLTCARE.spots} />
    </PieceFrame>
  )
}
