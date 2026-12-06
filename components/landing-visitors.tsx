'use client'

import { useEffect, useState } from 'react'
import { fill } from '../lib/labels'
import { visitorsNext, type VisitorsSettings } from '../lib/landing'

const LABELS = { text: '{count} pessoas na loja agora' }
export type LandingVisitorsLabels = typeof LABELS

/** Classe: landing-visitors. */
export function LandingVisitors({ settings, labels }: { settings: VisitorsSettings; labels?: Partial<LandingVisitorsLabels> }) {
  const { min, max } = settings
  // O meio da faixa no servidor e no primeiro desenho do navegador, para os dois baterem.
  const [count, setCount] = useState(() => visitorsNext({ min, max }, undefined, () => 0.5))

  useEffect(() => {
    setCount(visitorsNext({ min, max }))
    const timer = setInterval(() => setCount((current) => visitorsNext({ min, max }, current)), 8000)
    return () => clearInterval(timer)
  }, [min, max])

  // O texto do lojista marca o número com {quantidade}.
  return <p className="landing-visitors">{fill(settings.text || labels?.text || LABELS.text, { count, quantidade: count })}</p>
}
