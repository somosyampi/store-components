import Link from 'next/link'

const LABELS = {
  popular: 'Os mais buscados',
}
export type PopularLabels = typeof LABELS

type Props = {
  terms: string[]
  title?: string | null
  labels?: Partial<PopularLabels>
}

/** Classes: popular, chips. De uso geral: eyebrow. */
export function Popular({ terms, title, labels }: Props) {
  if (!terms.length) return null

  const t = { ...LABELS, ...labels }

  return (
    <nav className="popular" aria-label={title || t.popular}>
      {title && <p className="eyebrow">{title}</p>}
      <div className="chips">
        {terms.map((term) => (
          <Link key={term} href={`/busca?q=${encodeURIComponent(term)}`}>
            {term}
          </Link>
        ))}
      </div>
    </nav>
  )
}
