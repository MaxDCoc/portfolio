import { Component, Suspense, type ReactNode } from 'react'
import type { ProjectSlug } from '../content/slugs'
import { PIECES } from './registry'
import './pieces.css'

/** If a piece's chunk cannot load (offline, a stale deploy), the case shows its cover instead. */
class PieceBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

/** The interactive piece of a case, or the fallback when the project has none. */
export function PieceSlot({ slug, fallback }: { slug: ProjectSlug; fallback: ReactNode }) {
  const Piece = PIECES[slug]
  if (!Piece) return <>{fallback}</>
  return (
    <PieceBoundary fallback={fallback}>
      <Suspense fallback={<div className="piece piece--skeleton" aria-hidden="true" />}>
        <Piece />
      </Suspense>
    </PieceBoundary>
  )
}
