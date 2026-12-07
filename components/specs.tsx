import { specs } from '../lib/specs'
import { Prose } from './prose'

/** Classes: specs, specs-note e, no texto que não vira lista de pares, as de Prose. */
export function Specs({ html }: { html: string }) {
  const sheet = specs(html)
  if (!sheet) return <Prose html={html} />

  return (
    <>
      <dl className="specs">
        {sheet.rows.map(([name, value], index) => (
          <div key={index}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {sheet.notes.map((note, index) => (
        <p key={index} className="specs-note">
          {note}
        </p>
      ))}
    </>
  )
}
