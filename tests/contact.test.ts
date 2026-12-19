import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { checkDraft, LIMITS, mailtoFor, sendDraft } from '../src/lib/contact'
import { SITE } from '../src/content/site'
import { POST } from '../api/contact'

const DRAFT = { name: 'Ada Lovelace', email: 'ada@example.com', message: 'Hello Max.\nCan we talk on Monday?' }

describe('checkDraft', () => {
  it('accepts a full draft and trims it', () => {
    expect(checkDraft({ name: '  Ada Lovelace ', email: ' ada@example.com ', message: ` ${DRAFT.message}\n` })).toEqual({ ok: true, draft: DRAFT })
  })

  it('asks for every field that is missing, blank or not text', () => {
    const all = { name: 'required', email: 'required', message: 'required' }
    expect(checkDraft({})).toEqual({ ok: false, problems: all })
    expect(checkDraft({ name: '  ', email: '\t', message: '\n' })).toEqual({ ok: false, problems: all })
    expect(checkDraft({ name: 7, email: null, message: ['x'] })).toEqual({ ok: false, problems: all })
    for (const junk of [null, undefined, 'text', 3, []]) expect(checkDraft(junk)).toEqual({ ok: false, problems: all })
  })

  it('tells a real address from a typo', () => {
    for (const email of ['ada@example.com', 'ada.l+work@mail.example.co.uk', 'ñandú@ejemplo.com.ar']) {
      expect(checkDraft({ ...DRAFT, email }).ok, email).toBe(true)
    }
    for (const email of ['ada', 'ada@', '@example.com', 'ada@example', 'ada @example.com', 'ada@example.com, eve@example.com', 'ada@example.com>', 'ada@example.']) {
      expect(checkDraft({ ...DRAFT, email }), email).toEqual({ ok: false, problems: { email: 'invalid' } })
    }
  })

  it('accepts each field at its limit and refuses one character more', () => {
    const atLimit = { name: 'n'.repeat(LIMITS.name), email: `${'e'.repeat(LIMITS.email - 12)}@example.com`, message: 'm'.repeat(LIMITS.message) }
    expect(checkDraft(atLimit).ok).toBe(true)
    expect(checkDraft({ name: `${atLimit.name}n`, email: `e${atLimit.email}`, message: `${atLimit.message}m` })).toEqual({
      ok: false,
      problems: { name: 'tooLong', email: 'tooLong', message: 'tooLong' },
    })
  })

  it('keeps the name on one line, so it cannot break the subject', () => {
    const result = checkDraft({ ...DRAFT, name: 'Ada\r\nBcc: eve@example.com' })
    expect(result).toEqual({ ok: true, draft: { ...DRAFT, name: 'Ada Bcc: eve@example.com' } })
  })
})

describe('mailtoFor', () => {
  it('carries the message, with its line breaks and symbols', () => {
    const link = mailtoFor('max@example.com', { ...DRAFT, message: 'A & B?\n100% sí' })
    expect(link.startsWith('mailto:max@example.com?')).toBe(true)
    const params = new Map(link.split('?')[1].split('&').map((p) => p.split('=').map(decodeURIComponent) as [string, string]))
    expect(params.get('subject')).toContain('Ada Lovelace')
    expect(params.get('body')).toBe('A & B?\r\n100% sí')
    // Mail apps show a plus sign as it is, so spaces must travel as %20.
    expect(link).not.toContain('+')
  })

  it('leaves a long message out, because Windows refuses very long links', () => {
    const link = mailtoFor('max@example.com', { ...DRAFT, message: 'ñ'.repeat(LIMITS.message) })
    expect(link.length).toBeLessThanOrEqual(1900)
    expect(link).not.toContain('body=')
    expect(link).toContain('subject=')
  })

  it('does not throw on half an emoji', () => {
    expect(() => mailtoFor('max@example.com', { ...DRAFT, message: 'cut \ud83d' })).not.toThrow()
  })
})

describe('sendDraft', () => {
  afterEach(() => vi.unstubAllGlobals())
  const answer = (response: Response | Error) => {
    const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => {
      if (response instanceof Error) throw response
      return response
    })
    vi.stubGlobal('fetch', fetchMock)
    return fetchMock
  }

  it('posts the draft as JSON and reports success', async () => {
    const fetchMock = answer(Response.json({ ok: true }))
    expect(await sendDraft(DRAFT, '', 'es')).toBe(true)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/contact')
    expect(init.method).toBe('POST')
    expect(new Headers(init.headers).get('content-type')).toBe('application/json')
    expect(JSON.parse(String(init.body))).toEqual({ ...DRAFT, website2: '', lang: 'es' })
  })

  it('never calls it sent when the answer is an error, a web page or nothing', async () => {
    for (const response of [
      Response.json({ error: 'send' }, { status: 502 }),
      Response.json({ ok: true }, { status: 500 }),
      new Response('<!doctype html><title>Home</title>', { headers: { 'content-type': 'text/html' } }),
      Response.json(null),
      new TypeError('Failed to fetch'),
    ]) {
      answer(response)
      expect(await sendDraft(DRAFT, '', 'en')).toBe(false)
    }
  })
})

describe('POST /api/contact', () => {
  const resend = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ id: 'test' }))
  beforeEach(() => {
    resend.mockClear()
    vi.stubGlobal('fetch', resend)
    vi.stubEnv('RESEND_API_KEY', 'test-key')
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  const post = (body: unknown, type = 'application/json') =>
    POST(
      new Request('https://site.test/api/contact', {
        method: 'POST',
        headers: { 'content-type': type },
        body: typeof body === 'string' ? body : JSON.stringify(body),
      }),
    )
  const valid = { ...DRAFT, website2: '', lang: 'es' }

  it('sends one plain text email to the owner, and a reply goes to the visitor', async () => {
    const response = await post(valid)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(resend).toHaveBeenCalledTimes(1)
    const [url, init] = resend.mock.calls[0]
    expect(url).toBe('https://api.resend.com/emails')
    const headers = new Headers(init.headers)
    expect(headers.get('authorization')).toBe('Bearer test-key')
    expect(headers.get('user-agent')).toBeTruthy()
    const mail = JSON.parse(String(init.body))
    expect(mail.from).toBe('Portfolio <onboarding@resend.dev>')
    expect(mail.to).toEqual([SITE.email])
    expect(mail.reply_to).toBe(DRAFT.email)
    expect(mail.subject).toContain(DRAFT.name)
    for (const part of [DRAFT.name, DRAFT.email, DRAFT.message]) expect(mail.text).toContain(part)
    expect(mail.html).toBeUndefined()
  })

  it('checks the draft again and names the problems', async () => {
    const response = await post({ ...valid, name: '', email: 'ada' })
    expect(response.status).toBe(422)
    expect(await response.json()).toEqual({ error: 'fields', problems: { name: 'required', email: 'invalid' } })
    expect(resend).not.toHaveBeenCalled()
  })

  it('refuses a filled trap out loud, so a person caught by autofill is not told it was sent', async () => {
    const response = await post({ ...valid, website2: 'https://spam.example' })
    expect(response.status).toBe(422)
    expect((await response.json()).ok).toBeUndefined()
    expect(resend).not.toHaveBeenCalled()
  })

  it('refuses what is not JSON, is too large or is broken', async () => {
    expect((await post(JSON.stringify(valid), 'text/plain')).status).toBe(415)
    expect((await post('name=Ada', 'application/x-www-form-urlencoded')).status).toBe(415)
    expect((await post({ ...valid, message: 'm'.repeat(20_001) })).status).toBe(413)
    expect((await post('{"name":')).status).toBe(400)
    expect((await post('null')).status).toBe(422)
    expect(resend).not.toHaveBeenCalled()
  })

  it('accepts a message at the limit even when every character needs escaping', async () => {
    expect((await post({ ...valid, message: '"'.repeat(LIMITS.message) })).status).toBe(200)
  })

  it('says it is unavailable without the key', async () => {
    vi.stubEnv('RESEND_API_KEY', '')
    expect((await post(valid)).status).toBe(503)
    expect(resend).not.toHaveBeenCalled()
  })

  it('answers 502 when Resend refuses or cannot be reached, and logs no personal data', async () => {
    const log = vi.mocked(console.error)
    resend.mockResolvedValueOnce(Response.json({ message: `cannot send to ${DRAFT.email}` }, { status: 403 }))
    expect((await post(valid)).status).toBe(502)
    resend.mockRejectedValueOnce(new TypeError('fetch failed'))
    expect((await post(valid)).status).toBe(502)
    expect(log).toHaveBeenCalledTimes(2)
    const logged = JSON.stringify(log.mock.calls)
    for (const secret of [DRAFT.name, DRAFT.email, 'Monday', 'test-key']) expect(logged).not.toContain(secret)
  })
})
