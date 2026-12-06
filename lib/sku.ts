import type { Prices, Sku, Variation } from './types'

const has = (sku: Sku, values: number[]) => values.every((value) => sku.combinations.split('-').includes(String(value)))

export const skuFor = (skus: Sku[], variations: Variation[], picked: number[]) => (picked.length === variations.length ? skus.find((sku) => has(sku, picked)) : undefined)

export const canPick = (skus: Sku[], choice: number[]) => skus.some((sku) => !sku.blocked_sale && has(sku, choice))

export function pickedOf(sku: Sku, variations: Variation[]) {
  const values = sku.combinations.split('-')

  return variations.flatMap((variation) => variation.values.data.find((value) => values.includes(String(value.id)))?.id ?? [])
}

export function soldOut(skus: Sku[], variations: Variation[], picked: number[]) {
  if (skus.every((sku) => sku.blocked_sale)) return true
  if (picked.length < variations.length) return false

  return skuFor(skus, variations, picked)?.blocked_sale ?? true
}

// A API soma o estoque mesmo do SKU sem controle, e aí o número não diz quanto resta.
export const unitsLeft = ({ quantity_managed, total_in_stock = 0 }: Pick<Sku, 'quantity_managed' | 'total_in_stock'>, limit: number) =>
  quantity_managed === true && total_in_stock !== null && total_in_stock > 0 && total_in_stock <= limit ? total_in_stock : null

type Priced<P> = { prices: { data: P } }

// Com todos os SKUs no mesmo preço vale o do produto, que o tema lê do checkout (lib/prices.ts).
export const skuPrices = <P extends Pick<Prices, 'price'>>(sku: Priced<P> | undefined, skus: Priced<P>[], prices: P) =>
  sku && skus.some((other) => other.prices.data.price !== skus[0].prices.data.price) ? sku.prices.data : prices
