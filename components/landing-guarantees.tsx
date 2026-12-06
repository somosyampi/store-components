import type { ReactNode } from 'react'
import type { GuaranteesSettings } from '../lib/landing'

/** Classes: landing-guarantees, landing-guarantee. */
export function LandingGuarantees({ settings, icon }: { settings: GuaranteesSettings; icon?: (name: string) => ReactNode }) {
  const items = (settings.items ?? []).filter((item) => item.title)
  if (!items.length) return null

  return (
    <section className="landing-guarantees">
      {settings.title && <h2>{settings.title}</h2>}
      <ul>
        {items.map((item, index) => (
          <li key={index} className="landing-guarantee">
            {item.icon && icon?.(item.icon)}
            <strong>{item.title}</strong>
            {item.text && <p>{item.text}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
