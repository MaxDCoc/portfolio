import { SITE } from '../content/site'

export interface RepoActivity {
  name: string
  url: string
  pushedAt: string
}

/**
 * Snapshot of the public repos on the day this was built. It renders instantly and is
 * the fallback when the GitHub API is rate limited or offline (60 requests/hour per IP).
 */
const SNAPSHOT: RepoActivity[] = [
  { name: 'carpincho', url: `${SITE.github}/carpincho`, pushedAt: '2026-11-16T22:00:00Z' },
  { name: 'faro', url: `${SITE.github}/faro`, pushedAt: '2026-11-16T22:00:00Z' },
  { name: 'TPI_IA_2026', url: `${SITE.github}/TPI_IA_2026`, pushedAt: '2026-11-16T12:00:00Z' },
  { name: 'flota-ops', url: `${SITE.github}/flota-ops`, pushedAt: '2026-11-12T15:00:00Z' },
  { name: 'SUSI', url: `${SITE.github}/SUSI`, pushedAt: '2026-10-28T10:00:00Z' },
]

export const ACTIVITY_SNAPSHOT = SNAPSHOT

interface ApiRepo {
  name: string
  html_url: string
  pushed_at: string
  fork: boolean
  archived: boolean
}

const CACHE_KEY = 'gh-activity-v2'
const CACHE_MS = 30 * 60 * 1000

/**
 * The five most recently pushed repos that are not forks. Never throws.
 * The profile repository is left out: a daily job commits to it, so it would always sit on top.
 * The cache lives in localStorage for half an hour, which keeps a returning visitor well inside
 * the API's 60 requests per hour.
 */
export async function fetchActivity(signal?: AbortSignal): Promise<RepoActivity[]> {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (raw) {
      const cached = JSON.parse(raw) as { at: number; items: RepoActivity[] }
      if (Date.now() - cached.at < CACHE_MS && cached.items.length) return cached.items
    }
  } catch {
    /* storage unavailable, fetch fresh */
  }

  try {
    const res = await fetch(`https://api.github.com/users/${SITE.githubUser}/repos?sort=pushed&per_page=15`, {
      signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!res.ok) return SNAPSHOT
    const repos = (await res.json()) as ApiRepo[]
    const items = repos
      .filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== SITE.githubUser.toLowerCase())
      .slice(0, 5)
      .map((r) => ({ name: r.name, url: r.html_url, pushedAt: r.pushed_at }))
    if (!items.length) return SNAPSHOT
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), items }))
    } catch {
      /* ignore */
    }
    return items
  } catch {
    return SNAPSHOT
  }
}
