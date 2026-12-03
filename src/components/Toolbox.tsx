import { TOOLBOX } from '../content/toolbox'
import { useI18n } from '../lib/i18n'
import { BrandIcon } from './BrandIcon'
import { RevealText } from './Reveal'
import './toolbox.css'

/**
 * The stack as a spec sheet. Every group is on the page at once, so it can be scanned,
 * searched with the browser and printed. Nothing hides behind a tab.
 */
export function Toolbox() {
  const { t, pick } = useI18n()

  return (
    <section className="section toolbox" id="toolbox" aria-labelledby="toolbox-title">
      <div className="wrap">
        <div className="toolbox__head">
          <RevealText as="h2" className="h2" id="toolbox-title">
            {t.toolbox.title}
          </RevealText>
          <p className="lead">{t.toolbox.lead}</p>
        </div>

        <dl className="spec">
          {TOOLBOX.map((group) => (
            <div key={group.id} className="spec__row">
              <dt className="spec__label">
                {pick(group.label)}
                <span className="dot spec__count" aria-hidden="true">
                  {group.items.length}
                </span>
              </dt>
              <dd className="spec__items">
                <ul>
                  {group.items.map((item) => (
                    <li key={item.name} className="tool">
                      <BrandIcon icon={item.icon} name={item.name} size={18} />
                      <span>{item.name}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
