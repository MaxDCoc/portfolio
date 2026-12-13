import { siHuawei } from 'simple-icons'
import { useI18n } from '../lib/i18n'
import { Fade, RevealText } from './Reveal'
import { CountUp, useTilt } from './fx/Fx'
import './record.css'

/** Seven cells for seven facts, so the bento grid has no empty tile. */
export function TrackRecord() {
  const { t } = useI18n()
  const r = t.record
  // The award cell leans toward the pointer like a medal in a case (Expo App Awards).
  const tilt = useTilt(6)

  return (
    <section className="section record" id="record" aria-labelledby="record-title">
      <div className="wrap">
        <RevealText as="h2" className="h2" id="record-title">
          {r.title}
        </RevealText>

        <div className="bento">
          <Fade as="article" className="cell cell--global" {...tilt}>
            {/* A tall poster label down the edge, as on the A' Design Award category pages. */}
            <span className="cell__tag" aria-hidden="true">
              {t.fx.awardTag}
            </span>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
              <path d={siHuawei.path} />
            </svg>
            <div>
              <p className="cell__num cell__num--xl dot">{r.global.value}</p>
              <h3 className="cell__title">{r.global.title}</h3>
              <p className="cell__body">{r.global.body}</p>
              {/* The body already says these figures; the row counts them up (Web Design Awards). */}
              <div className="cell__stats" aria-hidden="true">
                {t.fx.stats.map((s) => (
                  <div key={s.label}>
                    <span className="cell__stat dot">
                      <CountUp value={s.value} plus={s.plus} />
                    </span>
                    <span className="cell__stat-label">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </Fade>

          <Fade as="article" className="cell cell--latam" delay={0.06}>
            <p className="cell__num dot">{r.latam.value}</p>
            <div>
              <h3 className="cell__title">{r.latam.title}</h3>
              <p className="cell__body">{r.latam.body}</p>
            </div>
          </Fade>

          <Fade as="article" className="cell cell--rally" delay={0.12}>
            <p className="cell__num dot">{r.rally.value}</p>
            <div>
              <h3 className="cell__title">{r.rally.title}</h3>
              <p className="cell__body">{r.rally.body}</p>
            </div>
          </Fade>

          <Fade as="article" className="cell cell--inaria" delay={0.06}>
            <div className="cell__row">
              <p className="cell__num dot">{r.inaria.value}</p>
              <div>
                <h3 className="cell__title">{r.inaria.title}</h3>
                <p className="cell__body">{r.inaria.body}</p>
              </div>
            </div>
          </Fade>

          <Fade as="article" className="cell cell--papers" delay={0.06}>
            <div className="cell__row">
              <p className="cell__num dot">{r.papers.value}</p>
              <div>
                <h3 className="cell__title">{r.papers.title}</h3>
                <p className="cell__body">{r.papers.body}</p>
              </div>
            </div>
            <ul className="cell__list">
              {r.papers.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Fade>

          <Fade as="article" className="cell cell--research" delay={0.06}>
            <p className="cell__num dot">{r.research.value}</p>
            <div>
              <h3 className="cell__title">{r.research.title}</h3>
              <p className="cell__body">{r.research.body}</p>
            </div>
          </Fade>

          <Fade as="article" className="cell cell--cert" delay={0.12}>
            <p className="cell__num dot">{r.cert.value}</p>
            <div>
              <h3 className="cell__title">{r.cert.title}</h3>
              <p className="cell__body">{r.cert.body}</p>
            </div>
          </Fade>
        </div>
      </div>
    </section>
  )
}
