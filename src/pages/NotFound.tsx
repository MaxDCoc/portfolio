import { ArrowRight } from '@phosphor-icons/react'
import { useI18n } from '../lib/i18n'
import { Link } from '../lib/router'

export function NotFound() {
  const { t } = useI18n()
  return (
    <section className="section">
      <div className="wrap" style={{ minHeight: '56dvh', display: 'grid', alignContent: 'center', gap: '1.5rem' }}>
        <p className="dot" style={{ fontSize: 'var(--step-5)', lineHeight: 0.9, color: 'var(--accent-text)' }}>
          404
        </p>
        <h1 className="h2">{t.notFound.title}</h1>
        <p className="lead">{t.notFound.body}</p>
        <div>
          <Link to="/" className="btn">
            {t.notFound.cta}
            <ArrowRight size={18} weight="bold" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
