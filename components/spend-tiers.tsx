import { brl } from '../lib/format'
import { fill } from '../lib/labels'
import type { SpendTier } from '../lib/offers'

const LABELS = {
  title: 'Desconto pelo valor da compra',
  tier: 'A partir de {min}: {percent}% off',
  range: 'De {min} a {max}: {percent}% off',
}
export type SpendTiersLabels = typeof LABELS

type Props = {
  tiers: SpendTier[]
  labels?: Partial<SpendTiersLabels>
}

/** Classes: spend-tiers, spend-tiers-title. De uso geral: eyebrow. */
export function SpendTiers({ tiers, labels }: Props) {
  if (!tiers.length) return null

  const t = { ...LABELS, ...labels }

  return (
    <div className="spend-tiers">
      <p className="eyebrow spend-tiers-title">{t.title}</p>
      <ul>
        {tiers.map((tier) => (
          <li key={`${tier.min}-${tier.percent}`}>
            {tier.max === undefined
              ? fill(t.tier, { min: brl(tier.min), percent: tier.percent.toLocaleString('pt-BR') })
              : fill(t.range, { min: brl(tier.min), max: brl(tier.max), percent: tier.percent.toLocaleString('pt-BR') })}
          </li>
        ))}
      </ul>
    </div>
  )
}
