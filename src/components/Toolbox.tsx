import { useRef, useState, type KeyboardEvent } from 'react'
import { TOOLBOX } from '../content/toolbox'
import { useI18n } from '../lib/i18n'
import { BrandIcon } from './BrandIcon'
import { RevealText } from './Reveal'
import './toolbox.css'

export function Toolbox() {
  const { t, pick } = useI18n()
  const [active, setActive] = useState(TOOLBOX[0].id)
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({})
  const group = TOOLBOX.find((g) => g.id === active) ?? TOOLBOX[0]

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TOOLBOX.findIndex((g) => g.id === active)
    let next = i
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % TOOLBOX.length
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + TOOLBOX.length) % TOOLBOX.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = TOOLBOX.length - 1
    else return
    e.preventDefault()
    setActive(TOOLBOX[next].id)
    tabs.current[TOOLBOX[next].id]?.focus()
  }

  return (
    <section className="section toolbox" id="toolbox" aria-labelledby="toolbox-title">
      <div className="wrap">
        <div className="toolbox__head">
          <RevealText as="h2" className="h2" id="toolbox-title">
            {t.toolbox.title}
          </RevealText>
          <p className="lead">{t.toolbox.lead}</p>
        </div>

        <div className="toolbox__grid">
          <div className="toolbox__tabs" role="tablist" aria-label={t.a11y.toolboxTabs} onKeyDown={onKeyDown}>
            {TOOLBOX.map((g) => (
              <button
                key={g.id}
                ref={(el) => {
                  tabs.current[g.id] = el
                }}
                type="button"
                role="tab"
                id={`tab-${g.id}`}
                className="toolbox__tab"
                aria-selected={g.id === active}
                aria-controls="toolbox-panel"
                tabIndex={g.id === active ? 0 : -1}
                onClick={() => setActive(g.id)}
              >
                <span>{pick(g.label)}</span>
                <span className="dot toolbox__count" aria-hidden="true">
                  {g.items.length}
                </span>
              </button>
            ))}
          </div>

          <div
            className="toolbox__panel"
            role="tabpanel"
            id="toolbox-panel"
            aria-labelledby={`tab-${active}`}
            key={active}
          >
            <ul className="toolbox__items">
              {group.items.map((item, n) => (
                <li key={item.name} className="tool" style={{ '--n': n } as React.CSSProperties}>
                  <BrandIcon icon={item.icon} name={item.name} size={26} />
                  <span>{item.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
