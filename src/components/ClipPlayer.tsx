import type { CSSProperties } from 'react'
import { CLIP_NOTES } from '../content/clips'
import type { ProjectSlug } from '../content/slugs'
import { clipOf, stillOf } from '../lib/clips'
import { useI18n } from '../lib/i18n'
import { Film } from './Film'
import './clip.css'

/**
 * The clip of a project, with its note, in its case study and in the LockIT! chapter.
 * (On the featured cards the clips are played by ProjectClip.)
 */
export function ClipPlayer({ slug, caption }: { slug: ProjectSlug; /** In place of the clip's own note. */ caption?: string }) {
  const { t, pick } = useI18n()
  const src = clipOf(slug)
  const info = CLIP_NOTES[slug]
  if (!src || !info) return null
  const [width, height] = info.size
  return (
    <figure
      className="clip"
      data-phone={height > width * 1.2 || undefined}
      style={{ '--ratio': width / height } as CSSProperties}
    >
      <Film src={src} still={stillOf(slug)} size={info.size} label={t.clip.label} />
      <figcaption>{caption ?? pick(info.note)}</figcaption>
    </figure>
  )
}
