import { Fragment, type CSSProperties, type FocusEvent, type MouseEvent, type ReactNode } from 'react'
import { AWARDS, type Award } from '../content/awards'
import { useI18n } from '../lib/i18n'
import { Link } from '../lib/router'
import { scrollToId } from '../lib/smooth'
import { PhotoPile } from './PhotoPile'
import { Fade, RevealText } from './Reveal'
import { CountUp } from './fx/Fx'
import './record.css'

/**
 * The awards are a set of file folders, each with its photos inside. Scrolling files them one over
 * the other, with every tab still showing, and a tab brings its folder back. On a phone they are
 * simply one under the other. What has no photos goes below, in two cells.
 */
export function TrackRecord() {
  const { t } = useI18n()
  const r = t.record

  const folders: Record<Award['id'], { tab: string; value: string; title: string; body: string; more?: ReactNode }> = {
    huawei: {
      ...r.global,
      more: (
        <>
          {/* The text already says these figures; the row counts them up (Web Design Awards). */}
          <div className="folder__stats" aria-hidden="true">
            {t.fx.stats.map((s) => (
              <div key={s.label}>
                <span className="folder__stat dot">
                  <CountUp value={s.value} plus={s.plus} />
                </span>
                <span className="folder__stat-label">{s.label}</span>
              </div>
            ))}
          </div>
          <div className="folder__also">
            <p className="folder__also-value dot">{r.latam.value}</p>
            <div>
              <h4>{r.latam.title}</h4>
              <p>{r.latam.body}</p>
            </div>
          </div>
        </>
      ),
    },
    inaria: {
      ...r.inaria,
      more: (
        <Link className="link-arrow folder__link" to="/work/susi">
          {r.seeSusi}
        </Link>
      ),
    },
    conaiisi: {
      ...r.papers,
      more: (
        <ul className="folder__list">
          {r.papers.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ),
    },
    rally: r.rally,
  }

  const open = (e: MouseEvent, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    scrollToId(id)
  }

  // Going back with the keyboard can reach a folder that another one covers: it comes to the front.
  const onFocus = (e: FocusEvent<HTMLElement>, id: string) => {
    const folder = e.currentTarget
    const after = folder.nextElementSibling?.nextElementSibling
    if (!after?.classList.contains('folder') || !e.target.matches(':focus-visible')) return
    if (e.target.closest('.folder__tab')) return
    const seam = after.querySelector('.folder__body')
    if (seam && seam.getBoundingClientRect().top < e.target.getBoundingClientRect().bottom) scrollToId(id)
  }

  return (
    <section className="section record" id="record" aria-labelledby="record-title">
      <div className="wrap">
        <RevealText as="h2" className="h2" id="record-title">
          {r.title}
        </RevealText>

        <div className="folders" style={{ '--tabs': AWARDS.length } as CSSProperties}>
          {AWARDS.map((award, i) => {
            const f = folders[award.id]
            const id = `award-${award.id}`
            return (
              <Fragment key={award.id}>
                {/* Where the folder sits before it sticks: a stuck folder cannot be scrolled to. */}
                <span className="folders__mark" id={id} aria-hidden="true" />
                <article
                  className="folder"
                  data-tone={award.id}
                  style={{ '--i': i } as CSSProperties}
                  aria-labelledby={`${id}-title`}
                  onFocus={(e) => onFocus(e, id)}
                >
                  <a className="folder__tab" href={`#${id}`} onClick={(e) => open(e, id)}>
                    {f.tab}
                  </a>
                  <div className="folder__body">
                    <div className="folder__text">
                      <p className="folder__value dot">{f.value}</p>
                      <div>
                        <h3 className="folder__title" id={`${id}-title`}>
                          {f.title}
                        </h3>
                        <p className="folder__copy">{f.body}</p>
                        {f.more}
                      </div>
                    </div>
                    <PhotoPile prints={award.prints} name={f.tab} />
                  </div>
                </article>
              </Fragment>
            )
          })}
        </div>

        <div className="record__rest">
          {(['research', 'cert'] as const).map((key, i) => (
            <Fade as="article" key={key} className={`cell cell--${key}`} delay={i * 0.06}>
              <p className="cell__num dot">{r[key].value}</p>
              <div>
                <h3 className="cell__title">{r[key].title}</h3>
                <p className="cell__body">{r[key].body}</p>
              </div>
            </Fade>
          ))}
        </div>
      </div>
    </section>
  )
}
