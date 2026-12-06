import type { FaqSettings } from '../lib/landing'
import { RichText } from './rich-text'

/** Classes: landing-faq, landing-faq-item e a de RichText. */
export function LandingFaq({ settings }: { settings: FaqSettings }) {
  const items = (settings.items ?? []).filter((item) => item.question)
  if (!items.length) return null

  return (
    <section className="landing-faq">
      {settings.title && <h2>{settings.title}</h2>}
      {items.map((item, index) => (
        <details key={index} className="landing-faq-item">
          <summary>
            <h3>{item.question}</h3>
          </summary>
          {item.answer && <RichText value={item.answer} />}
        </details>
      ))}
    </section>
  )
}
