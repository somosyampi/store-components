import { brl } from '../lib/format'
import { fill } from '../lib/labels'
import type { SpendTier } from '../lib/offers'

const LABELS = {
  title: 'Desconto pelo valor da compra',
  /** Vazia, a nota sai: para o desconto que vale na loja toda. */
  note: 'Em produtos participantes',
  tier: 'A partir de {min}: {percent}% off',
  range: 'De {min} a {max}: {percent}% off',
}
export type SpendTiersLabels = typeof LABELS

type Props = {
  tiers: SpendTier[]
  labels?: Partial<SpendTiersLabels>
}

/** Classes: spend-tiers, spend-tiers-title, spend-tiers-note. De uso geral: eyebrow, note. */
export function SpendTiers({ tiers, labels }: Props) {
  if (!tiers.length) return null

  const t = { ...LABELS, ...labels }

  return (
    <div className="spend-tiers">
      <p className="eyebrow spend-tiers-title">{t.title}</p>
      {t.note && <p className="note spend-tiers-note">{t.note}</p>}
      <ul>
        {tiers.map((tier) => (
          <li key={`${tier.min}-${tier.percent}`}>
            {tier.max === undefined
              ? fill(t.tier, { min: brl(tier.min), percent: tier.percent })
              : fill(t.range, { min: brl(tier.min), max: brl(tier.max), percent: tier.percent })}
          </li>
        ))}
      </ul>
    </div>
  )
}
