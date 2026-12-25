import type { CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Cube } from '@phosphor-icons/react'
import { FINAL_PROJECT, PROJECTS, nextProject } from '../content/projects'
import { l, type L } from '../content/types'
import type { ProjectSlug } from '../content/slugs'
import { CaseMini } from '../components/CaseMini'
import { ClipPlayer } from '../components/ClipPlayer'
import { Cover } from '../components/Covers'
import { Fade, RevealText } from '../components/Reveal'
import { BrandIcon } from '../components/BrandIcon'
import { hasMini } from '../components/minis/Minis'
import { Magnetic } from '../components/Magnetic'
import { useI18n } from '../lib/i18n'
import { Link } from '../lib/router'
import { shot } from '../lib/assets'
import { clipOf } from '../lib/clips'
import { TOOLBOX } from '../content/toolbox'
import { plateOf } from '../lib/plates'
import { PieceSlot } from '../pieces/PieceSlot'
import './case.css'

interface GalleryItem {
  shot: string
  alt: L
  phone?: boolean
}

const GALLERY: Partial<Record<ProjectSlug, { items: GalleryItem[]; caption?: L; photos?: boolean }>> = {
  lockit: {
    caption: l(
      'Screens of the demo app from the LockIT! stand at UTN FRRe. The code screen talks to the real firmware over USB.',
      'Pantallas de la app demo del stand de LockIT! en la UTN FRRe. La pantalla de código habla con el firmware real por USB.',
    ),
    items: [
      { shot: 'lockit-login', phone: true, alt: l('Sign-in screen of the LockIT! demo app', 'Pantalla de ingreso de la app demo de LockIT!') },
      { shot: 'lockit-home', phone: true, alt: l('Home: nearest locker and quick actions', 'Inicio: locker más cercano y accesos rápidos') },
      { shot: 'lockit-packages', phone: true, alt: l('Parcels ready for pickup and parcels in transit', 'Paquetes listos para retirar y paquetes en tránsito') },
      {
        shot: 'lockit-code',
        phone: true,
        alt: l('Pickup code as a QR and a six digit PIN, with a USB connection to the locker', 'Código de retiro como QR y PIN de seis dígitos, con conexión USB al locker'),
      },
    ],
  },
  susi: {
    photos: true,
    caption: l('The INARIA Award, and the talk at CoNaIISI 2026.', 'El Premio INARIA y la charla en CoNaIISI 2026.'),
    items: [
      {
        shot: 'inaria-group',
        alt: l(
          'Maximiliano with the trophy, between two people; one of them holds the certificate awarded to SUSI',
          'Maximiliano con el trofeo, entre dos personas; una de ellas sostiene el certificado que recibió SUSI',
        ),
      },
      {
        shot: 'conaiisi-susi',
        alt: l('Maximiliano and another person on either side of the title slide of SUSI', 'Maximiliano y otra persona a los lados de la diapositiva de título de SUSI'),
      },
    ],
  },
  climax: {
    items: [
      { shot: 'climax-desktop', alt: l('Climax sign-in on desktop', 'Ingreso a Climax en escritorio') },
      { shot: 'climax-mobile', phone: true, alt: l('Climax sign-in on a phone', 'Ingreso a Climax en un celular') },
    ],
  },
  faro: {
    caption: l(
      'The demo instance. The history before the first start is synthetic, and every check after that is real.',
      'La instancia de demostración. El historial previo al primer arranque es sintético, y cada chequeo posterior es real.',
    ),
    items: [
      {
        shot: 'faro-dark',
        alt: l(
          'Faro status page in the dark theme: one service down, three operational, 90-day uptime bars and an open incident',
          'Página de estado de Faro en el tema oscuro: un servicio caído, tres operativos, barras de disponibilidad de 90 días y un incidente abierto',
        ),
      },
      { shot: 'faro-light', alt: l('The same status page in the light theme', 'La misma página de estado en el tema claro') },
    ],
  },
  'flota-ops': {
    caption: l(
      'All the data is fictional: companies, people, licence plates and email addresses.',
      'Todos los datos son ficticios: empresas, personas, patentes y correos.',
    ),
    items: [
      {
        shot: 'flota-n8n',
        alt: l(
          'The n8n workflow that sends fleet expiry notices every morning',
          'El flujo de n8n que envía los avisos de vencimientos de flota cada mañana',
        ),
      },
      {
        shot: 'flota-mail',
        alt: l('The test inbox with the emails the workflows generate', 'La bandeja de prueba con los emails que generan los flujos'),
      },
    ],
  },
}

/** Which toolbox icon belongs to a stack entry, by name. */
const ICON_BY_NAME = new Map(TOOLBOX.flatMap((g) => g.items).map((i) => [i.name.toLowerCase(), i.icon]))
const STACK_ALIASES: Record<string, string> = {
  'react native': 'react',
  anthropic: 'anthropic',
  'anthropic api': 'anthropic',
  'claude api': 'anthropic',
  'service worker': 'pwa',
  expo: 'expo',
  postgresql: 'postgresql',
  'docker compose': 'docker',
  'github actions': 'githubactions',
  'tailwind css': 'tailwindcss',
  node: 'nodejs',
  django: 'django',
  zod: 'zod',
}

export function CaseStudy({ slug }: { slug: ProjectSlug }) {
  const { t, lang, pick } = useI18n()
  const p = PROJECTS[slug]
  const next = nextProject(slug)
  const plate = plateOf(slug)
  const gallery = GALLERY[slug]
  // A project that is not on the home grid keeps its animation here.
  const mini = !p.featured && hasMini(slug)
  const paper = p.links.find((x) => x.kind === 'paper')
  const publication =
    slug === 'lockit' ? t.record.papers.items[0] : slug === 'crowdwisdom' ? t.record.papers.items[1] : null

  const facts: { label: string; value: string }[] = [
    { label: t.caseStudy.role, value: pick(p.role) },
    { label: t.caseStudy.period, value: pick(p.period) },
    ...(p.status ? [{ label: t.caseStudy.status, value: pick(p.status) }] : []),
    ...(p.team ? [{ label: t.caseStudy.team, value: pick(p.team) }] : []),
  ]

  return (
    <article className="case">
      <header className="case__hero" data-mini={mini || undefined}>
        <div className="wrap">
          <Link to="/" hash="work" className="case__back link-arrow">
            <ArrowLeft size={18} weight="bold" aria-hidden="true" />
            {t.caseStudy.back}
          </Link>
          <RevealText as="h1" className="case__title display">
            {pick(p.title)}
          </RevealText>
          <p className="case__tagline">{pick(p.tagline)}</p>

          <div className="case__actions">
            {/* The final project has no public link yet, but it has the live 3D locker on the home page. */}
            {p === FINAL_PROJECT && (
              <Magnetic>
                <Link className="btn" to="/" hash="lockit">
                  {t.caseStudy.see3d}
                  <Cube size={18} weight="bold" aria-hidden="true" />
                </Link>
              </Magnetic>
            )}
            {p.links.map((link) => (
              <Magnetic key={link.href}>
                <a className={link.kind === 'live' ? 'btn' : 'btn btn--ghost'} href={link.href} target="_blank" rel="noopener noreferrer">
                  {pick(link.label)}
                  <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
                  <span className="sr-only"> ({t.a11y.external})</span>
                </a>
              </Magnetic>
            ))}
          </div>
          {mini && <CaseMini key={slug} slug={slug} />}
        </div>
      </header>

      <div className="wrap">
        {/* The interactive piece takes the cover's place; projects without one keep the cover. */}
        <PieceSlot
          slug={slug}
          fallback={
            <div className="case__cover" style={{ '--plate-bg': plate.bg, '--plate-fg': plate.fg } as CSSProperties}>
              <Cover slug={slug} lang={lang} />
            </div>
          }
        />

        <dl className="case__facts">
          {facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>

        {p.metrics.length > 0 && (
          <ul className="case__metrics">
            {p.metrics.map((m) => (
              <li key={m.label.en}>
                <span className="dot case__num">{pick(m.value)}</span>
                <span className="case__metric-label">{pick(m.label)}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="case__body">
          {clipOf(slug) && (
            <section className="case__block" aria-labelledby="case-clip">
              <h2 id="case-clip" className="h3">
                {t.clip.title}
              </h2>
              <ClipPlayer key={slug} slug={slug} />
            </section>
          )}

          <section className="case__block" aria-labelledby="case-context">
            <h2 id="case-context" className="h3">
              {t.caseStudy.context}
            </h2>
            <Fade as="p" className="case__text">
              {pick(p.context)}
            </Fade>
          </section>

          <section className="case__block" aria-labelledby="case-built">
            <h2 id="case-built" className="h3">
              {p.neutral ? t.caseStudy.does : t.caseStudy.built}
            </h2>
            <ul className="case__list">
              {p.highlights[lang].map((h) => (
                <Fade as="li" key={h}>
                  {h}
                </Fade>
              ))}
            </ul>
          </section>

          {p.decision && (
            <section className="case__block case__decision" aria-labelledby="case-decision">
              <h2 id="case-decision" className="h3">
                {t.caseStudy.decision}
              </h2>
              <div>
                <p className="case__decision-title">{pick(p.decision.title)}</p>
                <Fade as="p" className="case__text">
                  {pick(p.decision.body)}
                </Fade>
              </div>
            </section>
          )}

          {publication && (
            <section className="case__block" aria-labelledby="case-paper">
              <h2 id="case-paper" className="h3">
                {t.record.papers.title}
              </h2>
              <p className="case__text case__paper">“{publication}”</p>
              {paper && (
                <a className="link-arrow" href={paper.href} target="_blank" rel="noopener noreferrer">
                  {pick(paper.label)}
                </a>
              )}
            </section>
          )}

          <section className="case__block" aria-labelledby="case-stack">
            <h2 id="case-stack" className="h3">
              {t.caseStudy.stack}
            </h2>
            <ul className="case__stack">
              {p.stack.map((s) => {
                const key = s.toLowerCase()
                const icon = ICON_BY_NAME.get(key) ?? STACK_ALIASES[key]
                return (
                  <li key={s} className="chip">
                    <BrandIcon icon={icon} name={s} size={16} />
                    {s}
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        {gallery && (
          <section className="case__gallery" aria-labelledby="case-gallery">
            <h2 id="case-gallery" className="h3">
              {gallery.photos ? t.caseStudy.photos : t.caseStudy.gallery}
            </h2>
            <ul className={gallery.photos ? 'gallery gallery--photos' : gallery.items.some((i) => i.phone) ? 'gallery gallery--phones' : 'gallery'}>
              {gallery.items.map((item) => {
                const img = shot(item.shot)
                if (!img) return null
                return (
                  <li key={item.shot} className={item.phone ? 'gallery__phone' : 'gallery__wide'}>
                    <img
                      src={img.src}
                      srcSet={img.srcSet}
                      sizes={item.phone ? '(min-width: 900px) 22vw, 70vw' : '(min-width: 900px) 60vw, 92vw'}
                      width={img.width}
                      height={img.height}
                      alt={pick(item.alt)}
                      loading="lazy"
                      decoding="async"
                    />
                  </li>
                )
              })}
            </ul>
            {gallery.caption && <p className="case__caption muted">{pick(gallery.caption)}</p>}
          </section>
        )}
      </div>

      <Link to={`/work/${next.slug}`} className="case__next">
        <span className="case__next-label">{t.caseStudy.next}</span>
        <span className="case__next-title display">
          {pick(next.title)}
          <ArrowRight size={48} weight="bold" aria-hidden="true" />
        </span>
      </Link>
    </article>
  )
}
