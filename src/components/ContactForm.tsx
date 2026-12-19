import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { PaperPlaneTilt } from '@phosphor-icons/react'
import { SITE } from '../content/site'
import { checkDraft, FIELDS, LIMITS, mailtoFor, sendDraft, type Draft, type Field, type Problems } from '../lib/contact'
import { fill } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { Magnetic } from './Magnetic'

const EMPTY: Draft = { name: '', email: '', message: '' }

interface Props {
  /** Called once the message is really on its way, with what was sent. */
  onSent: (draft: Draft) => void
  /** The other way to write, shown next to the send button. */
  children: ReactNode
}

/** The message form. It never clears what the visitor wrote unless the message was sent. */
export function ContactForm({ onSent, children }: Props) {
  const { t, lang } = useI18n()
  const f = t.contact.form
  const formRef = useRef<HTMLFormElement>(null)
  const trapRef = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [problems, setProblems] = useState<Problems>({})
  const [state, setState] = useState<'idle' | 'sending' | 'failed'>('idle')
  const sending = state === 'sending'

  const change = (field: Field, value: string) => {
    setDraft((d) => ({ ...d, [field]: value }))
    if (problems[field]) setProblems((p) => ({ ...p, [field]: undefined }))
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (sending) return
    const checked = checkDraft(draft)
    if (!checked.ok) {
      setProblems(checked.problems)
      setState('idle')
      const first = FIELDS.find((field) => checked.problems[field])
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    setProblems({})
    setState('sending')
    if (await sendDraft(checked.draft, trapRef.current?.value ?? '', lang)) {
      setDraft(EMPTY)
      setState('idle')
      onSent(checked.draft)
    } else {
      setState('failed')
    }
  }

  const messageFor = (field: Field) => {
    const problem = problems[field]
    if (!problem) return ''
    if (problem === 'required') return f.required[field]
    return problem === 'invalid' ? f.invalid : fill(f.tooLong, { n: LIMITS[field] })
  }

  const control = (field: Field) => ({
    id: `contact-${field}`,
    name: field,
    className: 'cform__input',
    value: draft[field],
    required: true,
    readOnly: sending,
    'aria-invalid': problems[field] ? true : undefined,
    'aria-describedby': problems[field] ? `contact-${field}-error` : undefined,
    onChange: (e: { target: { value: string } }) => change(field, e.target.value),
  })

  const row = (field: Field, input: ReactNode) => (
    <div className={`cform__field cform__field--${field}`}>
      <label htmlFor={`contact-${field}`}>{f[field]}</label>
      {input}
      {problems[field] && (
        <p className="cform__error" id={`contact-${field}-error`}>
          {messageFor(field)}
        </p>
      )}
    </div>
  )

  return (
    <form className="cform" ref={formRef} onSubmit={submit} noValidate aria-labelledby="contact-form-title">
      <h3 className="h3" id="contact-form-title">
        {f.title}
      </h3>

      <div className="cform__fields">
        {row('name', <input type="text" autoComplete="name" {...control('name')} />)}
        {row('email', <input type="email" autoComplete="email" spellCheck={false} {...control('email')} />)}
        {/* Without this, Lenis scrolls the page while the pointer is over a long message. */}
        {row('message', <textarea rows={4} data-lenis-prevent {...control('message')} />)}
      </div>

      {/* For bots only: out of sight, out of the tab order and out of the accessibility tree. */}
      <div className="cform__trap" aria-hidden="true">
        <label htmlFor="contact-website2">{f.trap}</label>
        <input ref={trapRef} id="contact-website2" name="website2" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div role="alert">
        {state === 'failed' && (
          <p className="cform__failed">
            {f.failed} <a href={mailtoFor(SITE.email, draft)}>{f.failedLink}</a>.
          </p>
        )}
      </div>

      <div className="cform__actions">
        <Magnetic>
          {/* aria-disabled and not disabled, so the focus stays on the button while it sends. */}
          <button type="submit" className="btn" aria-disabled={sending}>
            {sending ? f.sending : f.send}
            <PaperPlaneTilt size={18} weight="bold" aria-hidden="true" />
          </button>
        </Magnetic>
        {children}
      </div>
    </form>
  )
}
