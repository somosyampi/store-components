'use client'

import { useEffect, useState } from 'react'
import { visitorsNext, visitorsText, type VisitorsSettings } from '../lib/landing'

const LABELS = { text_one: '{count} pessoa na loja agora', text_other: '{count} pessoas na loja agora' }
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

  return <p className="landing-visitors">{visitorsText(count, settings.text, { ...LABELS, ...labels })}</p>
}
