/** The short silent films of the events, trimmed by hand, each with its still. Projects have their own in lib/clips.ts. */
const files = import.meta.glob('../assets/events/*.{mp4,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

/** Intrinsic size of each film. */
const SIZE: Record<string, [number, number]> = { 'huawei-medals': [640, 572] }

export interface Film {
  src: string
  still?: string
  size: [number, number]
}

export function filmOf(name: string): Film | undefined {
  const src = files[`../assets/events/${name}.mp4`]
  const size = SIZE[name]
  return src && size ? { src, still: files[`../assets/events/${name}.webp`], size } : undefined
}
