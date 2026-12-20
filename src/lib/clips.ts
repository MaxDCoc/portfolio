/**
 * The short silent clips of the real projects (recorded by scripts/record-clips.mjs). A file named
 * after a project's slug in src/assets/clips is all it takes for its card to play it.
 */
const files = import.meta.glob('../assets/clips/*.mp4', { eager: true, query: '?url', import: 'default' }) as Record<
  string,
  string
>

const CLIPS = new Map(Object.entries(files).map(([path, url]) => [path.replace(/^.*\/|\.mp4$/g, ''), url]))

export const CLIP_SLUGS = [...CLIPS.keys()]
export const clipOf = (slug: string): string | undefined => CLIPS.get(slug)

/** What starts a clip: the pointer or the focus, its card reaching the middle of the screen, or nothing. */
export type ClipMode = 'hover' | 'centre' | 'off'

export function clipMode(visitor: { reducedMotion: boolean; saveData: boolean; coarse: boolean }): ClipMode {
  if (visitor.reducedMotion || visitor.saveData) return 'off'
  return visitor.coarse ? 'centre' : 'hover'
}
