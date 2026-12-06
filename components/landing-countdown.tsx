'use client'

import { useEffect, useState } from 'react'
import { fill, plural } from '../lib/labels'
import { countdownEnd, endsAt, timeLeft, type CountdownSettings } from '../lib/landing'

const LABELS = {
  title: 'A oferta termina em',
  ended: 'Oferta encerrada',
  today: 'Até hoje às 23:59',
  until: 'Até {date} às {time}',
  days_one: 'dia',
  days_other: 'dias',
  hours: 'horas',
  minutes: 'minutos',
  seconds: 'segundos',
}
export type LandingCountdownLabels = typeof LABELS

const pad = (value: number) => String(value).padStart(2, '0')

/** Classes: landing-countdown, landing-countdown-title, landing-countdown-time, landing-countdown-part, landing-countdown-ended. Atributo: data-mode. */
export function LandingCountdown({ settings, labels }: { settings: CountdownSettings; labels?: Partial<LandingCountdownLabels> }) {
  const t = { ...LABELS, ...labels, ...(settings.title && { title: settings.title }), ...(settings.ended_text && { ended: settings.ended_text }) }
  const mode = settings.mode ?? 'daily'
  const [now, setNow] = useState<number>()

  useEffect(() => {
    const tick = () => setNow(Date.now())
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [])

  const at = now ?? Date.now()
  const end = countdownEnd(settings, at)
  if (end === null) return null
  const left = timeLeft(end, at)
  if (!left)
    return settings.ended === 'text' ? (
      <p className="landing-countdown landing-countdown-ended" data-mode={mode}>
        {t.ended}
      </p>
    ) : null

  const parts: [number | string, string][] = [
    ...(left.days > 0 ? [[left.days, plural(t.days_one, t.days_other, left.days)] as [number, string]] : []),
    [pad(left.hours), t.hours],
    [pad(left.minutes), t.minutes],
    [pad(left.seconds), t.seconds],
  ]

  return (
    <div className="landing-countdown" data-mode={mode}>
      <p className="landing-countdown-title">{t.title}</p>
      {/* O HTML vai para o cache: nele, a hora do fim; a contagem, só no navegador. */}
      {now === undefined ? (
        <p className="landing-countdown-time">
          <time dateTime={new Date(end).toISOString()}>{mode === 'daily' ? t.today : fill(t.until, endsAt(end))}</time>
        </p>
      ) : (
        <p className="landing-countdown-time" role="timer">
          {parts.map(([value, unit]) => (
            <span key={unit} className="landing-countdown-part">
              <strong>{value}</strong> {unit}
            </span>
          ))}
        </p>
      )}
    </div>
  )
}
