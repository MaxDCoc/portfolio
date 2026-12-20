import { describe, expect, it } from 'vitest'
import { statSync } from 'node:fs'
import { CLIP_NOTES } from '../src/content/clips'
import { FEATURED, FINAL_PROJECT } from '../src/content/projects'
import { clipMode, clipOf, CLIP_SLUGS, plays, stillOf } from '../src/lib/clips'
// @ts-expect-error the recorder's script is plain JavaScript
import { CLIPS } from '../scripts/clips.mjs'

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

describe('the clip of a page, which has a button', () => {
  it('plays by itself while it is on the screen', () => {
    expect(plays({ seen: true, choice: null, quiet: false })).toBe(true)
    expect(plays({ seen: false, choice: null, quiet: false })).toBe(false)
  })

  it('waits for the visitor with reduced motion or with data saver on', () => {
    expect(plays({ seen: true, choice: null, quiet: true })).toBe(false)
    expect(plays({ seen: true, choice: true, quiet: true })).toBe(true)
  })

  it('stays paused once the visitor pauses it, and never plays out of sight', () => {
    expect(plays({ seen: true, choice: false, quiet: false })).toBe(false)
    expect(plays({ seen: false, choice: true, quiet: false })).toBe(false)
  })
})

describe('the clip files', () => {
  it('belong to the final project or to a featured one, the ones with a place that plays them', () => {
    const shown = [FINAL_PROJECT, ...FEATURED].map((p) => p.slug)
    expect(CLIP_SLUGS.length).toBeGreaterThan(0)
    for (const slug of CLIP_SLUGS) expect(shown).toContain(slug)
  })

  it('come with a still, and with a note in both languages on what they show', () => {
    expect(Object.keys(CLIP_NOTES).sort()).toEqual([...CLIP_SLUGS].sort())
    for (const slug of CLIP_SLUGS) {
      expect(stillOf(slug), slug).toMatch(/\.webp$/)
      expect(CLIP_NOTES[slug]?.note.en.length, slug).toBeGreaterThan(40)
      expect(CLIP_NOTES[slug]?.note.es.length, slug).toBeGreaterThan(40)
    }
  })

  it('are announced with the size they were recorded at, so the page does not jump', () => {
    for (const slug of CLIP_SLUGS) {
      const { width, height } = CLIPS[slug].viewport
      expect(CLIP_NOTES[slug]?.size, slug).toEqual([width, height])
    }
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
