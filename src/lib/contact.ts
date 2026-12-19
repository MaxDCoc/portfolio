/**
 * The rules of the contact form, shared by the page and by the function that sends the email
 * (api/contact.ts). Keep this file free of imports: Vercel compiles it on its own.
 */
export type Field = 'name' | 'email' | 'message'
export type Problem = 'required' | 'invalid' | 'tooLong'
export type Draft = Record<Field, string>
export type Problems = Partial<Record<Field, Problem>>

export const FIELDS: readonly Field[] = ['name', 'email', 'message']
export const LIMITS: Record<Field, number> = { name: 100, email: 254, message: 4000 }

/** Good enough to catch a typo. Only sending to the address proves that it exists. */
const EMAIL = /^[^\s@<>,;]+@[^\s@<>,;.]+(\.[^\s@<>,;.]+)+$/

export type Checked = { ok: true; draft: Draft } | { ok: false; problems: Problems }

export function checkDraft(input: unknown): Checked {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const text = (field: Field) => {
    const value = raw[field]
    return typeof value === 'string' ? value.trim() : ''
  }
  // One line: the name goes into the subject of the email.
  const draft: Draft = { name: text('name').replace(/[\s\p{Cc}]+/gu, ' '), email: text('email'), message: text('message') }

  const problems: Problems = {}
  for (const field of FIELDS) {
    if (!draft[field]) problems[field] = 'required'
    else if (draft[field].length > LIMITS[field]) problems[field] = 'tooLong'
  }
  if (!problems.email && !EMAIL.test(draft.email)) problems.email = 'invalid'
  return Object.keys(problems).length ? { ok: false, problems } : { ok: true, draft }
}

/** Windows refuses links of about 2,000 characters, so a long message stays out of the link. */
const MAILTO_MAX = 1900

/** encodeURIComponent throws on half an emoji, which a cut paste can leave behind. */
const encode = (s: string) => encodeURIComponent(s.replace(/\p{Cs}/gu, '\ufffd'))

/** The way out when sending fails: the same message, ready in the visitor's own mail app. */
export function mailtoFor(to: string, draft: Draft): string {
  const base = `mailto:${to}?subject=${encode(`Portfolio: ${draft.name}`)}`
  const full = `${base}&body=${encode(draft.message.replace(/\r?\n/g, '\r\n'))}`
  return full.length <= MAILTO_MAX ? full : base
}

/**
 * Sends the draft. True only when the function itself says so: a static host answers any address
 * with the home page and status 200, and that must not read as "sent".
 */
export async function sendDraft(draft: Draft, trap: string, lang: string): Promise<boolean> {
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...draft, website2: trap, lang }),
      signal: AbortSignal.timeout(15_000),
    })
    if (!response.ok) return false
    const answer = (await response.json()) as { ok?: unknown } | null
    return answer?.ok === true
  } catch {
    return false
  }
}
