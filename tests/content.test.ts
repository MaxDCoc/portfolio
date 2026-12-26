import { describe, expect, it } from 'vitest'
import { hasMini } from '../src/components/minis/Minis'
import { CLIP_NOTES } from '../src/content/clips'
import { PROJECT_LIST, PROJECTS, FEATURED, REST, FINAL_PROJECT } from '../src/content/projects'
import { PROJECT_SLUGS } from '../src/content/slugs'
import { UI } from '../src/content/ui'
import { TOOLBOX } from '../src/content/toolbox'
import { SITE } from '../src/content/site'
import { LCD_CHARS } from '../src/three/lcdFont'
import { PIECES_COPY } from '../src/content/pieces'
import { MINI_COPY } from '../src/content/minis'

/** Collects every string in a nested value, with its path, so rules can be applied to all copy. */
function strings(value: unknown, path = ''): { path: string; text: string }[] {
  if (typeof value === 'string') return [{ path, text: value }]
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`))
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k))
  }
  return []
}

function keyShape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(keyShape)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, keyShape(v)]))
  }
  return typeof value
}

describe('projects', () => {
  it('has one entry per slug, and the slug matches its key', () => {
    expect(Object.keys(PROJECTS).sort()).toEqual([...PROJECT_SLUGS].sort())
    for (const slug of PROJECT_SLUGS) expect(PROJECTS[slug].slug).toBe(slug)
    expect(new Set(PROJECT_SLUGS).size).toBe(PROJECT_SLUGS.length)
  })

  it('features thirteen projects in the grid order, each with metrics', () => {
    expect(FEATURED.map((p) => p.slug)).toEqual([
      'susi',
      'faro',
      'cheprecio',
      'climax',
      'michicho',
      'carpincho',
      'eden',
      'auctions',
      'dataleak',
      'cuentas-claras',
      'voltcare',
      'deployflow',
      'eike',
    ])
    // The flag and the grid say the same, so no project is on both lists or on neither.
    expect(PROJECT_LIST.filter((p) => p.featured).map((p) => p.slug).sort()).toEqual(FEATURED.map((p) => p.slug).sort())
    for (const p of FEATURED) expect(p.metrics.length, p.slug).toBeGreaterThan(0)
  })

  it('covers the whole CV: DataLeak, the bottling line and the Pareto funnel', () => {
    for (const slug of ['dataleak', 'bottling', 'pareto-funnel']) {
      const p = (PROJECTS as Record<string, (typeof PROJECTS)['susi']>)[slug]
      expect(p, slug).toBeDefined()
      expect(p.highlights.en.length, slug).toBeGreaterThan(0)
      expect(p.highlights.es.length, slug).toBe(p.highlights.en.length)
    }
    // Their repositories are not public, so the page must not link to code.
    const byKey = PROJECTS as Record<string, (typeof PROJECTS)['susi']>
    expect(byKey.dataleak.links.some((x) => x.kind === 'code')).toBe(false)
    expect(byKey['pareto-funnel'].links.some((x) => x.kind === 'code')).toBe(false)
  })

  it('tells the DevOps capstone in the auctions case', () => {
    const copy = PROJECTS.auctions.highlights.en.join(' ')
    for (const word of ['60%', 'Semgrep', 'EC2', 'Grafana', 'k6']) expect(copy, word).toContain(word)
  })

  it('keeps the final project out of the work lists, since it has its own chapter', () => {
    expect(FINAL_PROJECT.slug).toBe('lockit')
    expect([...FEATURED, ...REST]).not.toContain(FINAL_PROJECT)
    expect(FEATURED.length + REST.length).toBe(PROJECT_LIST.length - 1)
  })

  it('keeps the animation of a project that left the grid, in its own page', () => {
    for (const p of FEATURED) expect(hasMini(p.slug), p.slug).toBe(true)
    expect(REST.filter((p) => hasMini(p.slug)).map((p) => p.slug)).toEqual(['crowdwisdom', 'la-fabiana'])
  })

  it('says how many projects are featured, and the number is right', () => {
    const words = { en: ['Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen'], es: ['Nueve', 'Diez', 'Once', 'Doce', 'Trece'] }
    for (const lang of ['en', 'es'] as const) {
      expect(UI[lang].work.lead.split(' ')[0], lang).toBe(words[lang][FEATURED.length - 9])
    }
  })

  it('is fully bilingual: no empty strings and equal bullet counts', () => {
    for (const p of PROJECT_LIST) {
      expect(p.highlights.en.length, `${p.slug} bullets`).toBe(p.highlights.es.length)
      expect(p.highlights.en.length).toBeGreaterThan(0)
      for (const { path, text } of strings({ ...p, slug: undefined })) {
        expect(text.trim().length, `${p.slug}.${path}`).toBeGreaterThan(0)
      }
    }
  })

  it('translates the names that are a description, and leaves the proper names alone', () => {
    const same = PROJECT_LIST.filter((p) => p.title.en === p.title.es).map((p) => p.slug)
    expect(same.sort()).toEqual(
      [
        'bienal', 'carpincho', 'cheprecio', 'climax', 'crowdwisdom', 'cuentas-claras', 'dataleak',
        'deployflow', 'eden', 'eike', 'faro', 'flota-ops', 'lockit', 'michicho', 'susi', 'voltcare',
      ].sort(),
    )
  })

  it('describes README-sourced projects in a neutral voice, with a link to the repository if it is public', () => {
    const neutral = PROJECT_LIST.filter((p) => p.neutral)
    expect(neutral.map((p) => p.slug).sort()).toEqual(['carpincho', 'cuentas-claras', 'eden', 'eike', 'faro', 'flota-ops', 'michicho'])
    for (const p of neutral) {
      // Two of them are still private on GitHub: a link there would end in a 404.
      const open = !['eden', 'michicho'].includes(p.slug)
      expect(p.links.some((link) => link.kind === 'code'), `${p.slug} links to its code`).toBe(open)
      const copy = [p.context.en, p.role.en, ...p.highlights.en, p.decision?.body.en ?? '', CLIP_NOTES[p.slug]?.note.en ?? ''].join(' ')
      expect(/\b(I|we|my|our)\b/.test(copy), `${p.slug} uses a first-person claim`).toBe(false)
    }
  })

  it('only links to https URLs, and code links point at the owner', () => {
    for (const p of PROJECT_LIST) {
      for (const link of p.links) {
        expect(link.href.startsWith('https://'), `${p.slug} ${link.href}`).toBe(true)
        if (link.kind === 'code') expect(link.href.startsWith(SITE.github + '/')).toBe(true)
      }
    }
  })
})

describe('copy rules', () => {
  const everything = [
    ...strings(UI.en, 'ui.en'),
    ...strings(UI.es, 'ui.es'),
    ...strings(PROJECT_LIST, 'projects'),
    ...strings(TOOLBOX, 'toolbox'),
    ...strings(PIECES_COPY, 'pieces'),
    ...strings(MINI_COPY, 'minis'),
    ...strings(CLIP_NOTES, 'clips'),
  ]

  it('never uses em or en dashes in visible copy', () => {
    const bad = everything.filter((s) => /[–—]/.test(s.text))
    expect(bad.map((b) => b.path)).toEqual([])
  })

  it('has the same keys in English and Spanish', () => {
    expect(keyShape(UI.es)).toEqual(keyShape(UI.en))
  })

  it('has no empty UI strings', () => {
    const empty = [...strings(UI.en), ...strings(UI.es)].filter((s) => s.text.trim() === '')
    expect(empty).toEqual([])
  })

  it('has six story steps in both languages, with identical ids', () => {
    expect(UI.en.story.steps).toHaveLength(6)
    expect(UI.es.story.steps.map((s) => s.id)).toEqual(UI.en.story.steps.map((s) => s.id))
  })

  it('keeps every LCD line within 16 columns and the 5x7 font', () => {
    const lines = [
      ...['en', 'es'].flatMap((l) => {
        const t = UI[l as 'en' | 'es']
        return [...t.story.lcd, ...t.story.lcdOpen, ...t.story.steps.flatMap((s) => s.lcd)]
      }),
    ]
    for (const line of lines) {
      expect(line.length, line).toBeLessThanOrEqual(16)
      for (const ch of line) expect(LCD_CHARS.includes(ch), `"${ch}" in "${line}"`).toBe(true)
    }
  })

  it('keeps the hero lead within 20 words', () => {
    for (const lang of ['en', 'es'] as const) {
      expect(UI[lang].hero.lead.split(/\s+/).length).toBeLessThanOrEqual(20)
    }
  })
})

describe('toolbox', () => {
  it('has unique group ids and no tool listed twice in a group', () => {
    expect(new Set(TOOLBOX.map((g) => g.id)).size).toBe(TOOLBOX.length)
    for (const group of TOOLBOX) {
      expect(group.items.length, group.id).toBeGreaterThan(0)
      expect(new Set(group.items.map((i) => i.name)).size, group.id).toBe(group.items.length)
    }
  })

  it('names tools the same way in both languages, with no English connector', () => {
    // Tool names are shown as they are on the Spanish page, so "X and Y" would read wrong there.
    const mixed = TOOLBOX.flatMap((g) => g.items).filter((i) => / and /.test(i.name))
    expect(mixed.map((i) => i.name)).toEqual([])
  })
})

describe('site facts', () => {
  it('does not publish a phone number', () => {
    // Any phone-like run of nine or more digits (spaces, dashes and a leading + allowed).
    // A pattern instead of the real number, so the number itself never lands in the repo.
    const phone = /\+?\d(?:[\s-]?\d){8,}/
    const all = JSON.stringify({ SITE, UI, PROJECTS, PIECES_COPY, MINI_COPY })
    expect(all.match(phone)?.[0] ?? null).toBeNull()
  })
})
