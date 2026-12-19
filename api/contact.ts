import { SITE } from '../src/content/site.js'
import { checkDraft } from '../src/lib/contact.js'

/**
 * POST /api/contact: the contact form's message, sent to the owner with Resend.
 * A Vercel function. It needs RESEND_API_KEY, and without an own domain Resend only delivers to the
 * address that owns the account, which here is also the only recipient.
 * Nothing is stored, and the logs never carry what the visitor wrote.
 */
const MAX_BODY = 20_000

const fail = (status: number, error: string, more: object = {}) => Response.json({ error, ...more }, { status })

export async function POST(request: Request): Promise<Response> {
  // JSON only: a form on another site cannot send it without the browser asking this one first.
  if (!/^application\/json\b/i.test(request.headers.get('content-type') ?? '')) return fail(415, 'type')
  const raw = await request.text()
  if (raw.length > MAX_BODY) return fail(413, 'size')

  let input: unknown
  try {
    input = JSON.parse(raw)
  } catch {
    return fail(400, 'json')
  }

  const checked = checkDraft(input)
  if (!checked.ok) return fail(422, 'fields', { problems: checked.problems })
  const { website2: trap, lang } = input as { website2?: unknown; lang?: unknown }
  // Nobody sees this field, so usually only a bot fills it. It gets a plain error and not a false
  // "sent": if a browser's autofill did it, the person still finds out.
  if (trap) return fail(422, 'trap')

  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.error('contact: RESEND_API_KEY is not set')
    return fail(503, 'unavailable')
  }

  const { name, email, message } = checked.draft
  try {
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        // Resend answers 403 to a request without one.
        'User-Agent': 'portfolio-contact/1.0',
      },
      body: JSON.stringify({
        from: 'Portfolio <onboarding@resend.dev>',
        to: [SITE.email],
        reply_to: email,
        subject: `Portfolio: ${name}`,
        text: `${message}\n\n--\n${name}\n${email}\n${lang === 'es' ? 'Página en español' : 'Página en inglés'}`,
      }),
      signal: AbortSignal.timeout(8_000),
    })
    if (sent.ok) return Response.json({ ok: true })
    console.error(`contact: Resend answered ${sent.status}`)
  } catch (error) {
    console.error(`contact: Resend could not be reached (${error instanceof Error ? error.name : 'unknown'})`)
  }
  return fail(502, 'send')
}
