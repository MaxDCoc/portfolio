import { describe, expect, it } from 'vitest'
import { statSync } from 'node:fs'
import { FEATURED } from '../src/content/projects'
import { clipMode, clipOf, CLIP_SLUGS } from '../src/lib/clips'

describe('when a project clip plays', () => {
  const normal = { reducedMotion: false, saveData: false, coarse: false }

  it('follows the mouse or the keyboard on a computer', () => {
    expect(clipMode(normal)).toBe('hover')
  })

  it('plays the card in the middle of the screen on a phone, which has no hover', () => {
    expect(clipMode({ ...normal, coarse: true })).toBe('centre')
  })

  it('never plays with reduced motion or with data saver on', () => {
    for (const coarse of [false, true]) {
      expect(clipMode({ ...normal, coarse, reducedMotion: true })).toBe('off')
      expect(clipMode({ ...normal, coarse, saveData: true })).toBe('off')
    }
  })
})

describe('the clip files', () => {
  it('belong to featured projects, the only ones with a card that plays them', () => {
    const featured = FEATURED.map((p) => p.slug)
    expect(CLIP_SLUGS.length).toBeGreaterThan(0)
    for (const slug of CLIP_SLUGS) expect(featured).toContain(slug)
  })

  it('are found by project, and a project without one has none', () => {
    expect(clipOf('la-fabiana')).toMatch(/la-fabiana.*\.mp4$/)
    expect(clipOf('pareto-funnel')).toBeUndefined()
  })

  it('stay light enough to start right after the pointer arrives', () => {
    for (const slug of CLIP_SLUGS) {
      expect(statSync(`src/assets/clips/${slug}.mp4`).size, slug).toBeLessThan(700 * 1024)
    }
  })
})
