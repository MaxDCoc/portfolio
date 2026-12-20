import type { ProjectSlug } from '../content/slugs'

/**
 * The short silent clips of the real projects (recorded by scripts/record-clips.mjs). A file named
 * after a project's slug in src/assets/clips is all it takes for its card to play it. Its page also
 * needs the still next to it and a note in content/clips.ts.
 */
const films = import.meta.glob('../assets/clips/*.mp4', { eager: true, query: '?url', import: 'default' })
const stills = import.meta.glob('../assets/clips/*.webp', { eager: true, query: '?url', import: 'default' })

const bySlug = (files: Record<string, unknown>) =>
  new Map(Object.entries(files as Record<string, string>).map(([path, url]) => [path.replace(/^.*\/|\.\w+$/g, ''), url]))
const CLIPS = bySlug(films)
const STILLS = bySlug(stills)

export const CLIP_SLUGS = [...CLIPS.keys()] as ProjectSlug[]
export const clipOf = (slug: string): string | undefined => CLIPS.get(slug)
/** The last frame of a clip, for when it is not playing. */
export const stillOf = (slug: string): string | undefined => STILLS.get(slug)

/** What starts the clip of a card: the pointer or the focus, its card reaching the middle of the screen, or nothing. */
export type ClipMode = 'hover' | 'centre' | 'off'

export function clipMode(visitor: { reducedMotion: boolean; saveData: boolean; coarse: boolean }): ClipMode {
  if (visitor.reducedMotion || visitor.saveData) return 'off'
  return visitor.coarse ? 'centre' : 'hover'
}

/**
 * Whether the clip of a page, which has a button, plays now. `choice` is what the visitor asked for
 * with that button, if anything; `quiet` is reduced motion or data saver, which wait to be asked.
 */
export function plays({ seen, choice, quiet }: { seen: boolean; choice: boolean | null; quiet: boolean }): boolean {
  return seen && (choice ?? !quiet)
}
