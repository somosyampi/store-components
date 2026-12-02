// /products com termo registra o termo entre os "mais buscados" da loja: as sugestões nunca a chamam.

import type { Facet, ListingState, Sort } from './routes'
import type { Prices } from './types'

export type Hit = {
  id: number
  name: string
  slug: string
  image_url: string | null
  /** O preço cheio; na API principal, `price` é o final. */
  price: number
  /** 0 quando o produto não está em promoção. */
  discount_price: number
}

type Bucket = { key: string; doc_count: number }

type Aggs = {
  brands?: { buckets: Bucket[] }
  categories?: Bucket[]
  attributes?: { key: string; values: { buckets: Bucket[] } }[]
}

/** Corte de relevância que a vitrine da Yampi envia nas duas rotas. */
const MIN_SCORE = '9'

// O serviço de busca não ordena por nome.
const ORDER: Partial<Record<Sort, string>> = {
  best_sellers: 'total_orders',
  newest: 'external_created_at',
  rating: 'rating',
  lowest_price: 'price:asc',
  highest_price: 'price:desc',
}
export const SEARCH_SORTS = Object.keys(ORDER) as Sort[]

type Source = { endpoint: string; storeId: number; signal?: AbortSignal }

async function get<T>({ endpoint, storeId, signal }: Source, path: string, params: [string, string][]): Promise<T> {
  const query = new URLSearchParams([['store_id', String(storeId)], ['min_score', MIN_SCORE], ...params])
  // Sem um sinal de quem chama, a espera tem limite: uma busca travada não segura a página.
  const response = await fetch(`${endpoint}/v1/search/public/${path}?${query}`, { signal: signal ?? AbortSignal.timeout?.(10_000), headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`A busca da Yampi respondeu ${response.status}`)

  return response.json()
}

// Os termos vêm do que os visitantes buscaram, sem filtro: sai o que não tem cara de busca, como link, e-mail, telefone ou documento.
const isTerm = (term: unknown): term is string => typeof term === 'string' && /^[\p{L}\d '&+,-]{2,40}$/u.test(term) && term.replace(/\D/g, '').length < 8

const SUGGESTIONS = 9

// Sem `q`, devolve os termos mais buscados da loja.
export async function suggest(source: Source, q = ''): Promise<string[]> {
  const { data } = await get<{ data: unknown }>(source, 'products/suggestions', q ? [['q', q]] : [])

  return Array.isArray(data) ? [...new Set(data.map((term) => (typeof term === 'string' ? term.trim() : term)).filter(isTerm))].slice(0, SUGGESTIONS) : []
}

export function topTerms(own: string[], popular: string[]) {
  const terms = new Map<string, string>()
  for (const term of [...own, ...popular].map((term) => term.trim())) if (term && !terms.has(term.toLowerCase())) terms.set(term.toLowerCase(), term)

  return [...terms.values()].slice(0, SUGGESTIONS)
}

// Sem termo, /products não registra nada.
// ponytail: para em 50 páginas (5.000 produtos); um catálogo maior pede um índice de sitemaps.
export async function catalog(source: Source): Promise<string[]> {
  const slugs: string[] = []
  for (let page = 1, last = 1; page <= last && page <= 50; page++) {
    const { data } = await get<{ data: { data: { content: { slug: string } }[]; last_page: number } }>(source, 'products', [
      ['paginate', 'true'],
      ['active', 'true'],
      ['include', 'slug'],
      ['limit', '100'],
      ['page', String(page)],
    ])
    slugs.push(...data.data.map((hit) => hit.content.slug))
    last = data.last_page
  }

  return slugs
}

const FACET_LABELS = { categories: 'Categorias', brand: 'Marca' }
export type FacetLabels = typeof FACET_LABELS

type Options = Source & ListingState & { q: string; limit?: number; labels?: Partial<FacetLabels> }

export async function search({ q, limit = 24, page, sort_by, filters = {}, labels, ...source }: Options) {
  // "Cor:Marrom" + "Cor:Preto" + "Fecho:Zíper" → "Cor:Marrom;Preto|Fecho:Zíper"
  const attributes = Object.entries(Object.groupBy(filters.attributes ?? [], (pair) => pair.split(':')[0]))
    .map(([name, pairs = []]) => `${name}:${pairs.map((pair) => pair.slice(name.length + 1)).join(';')}`)
    .join('|')

  const { data, aggs } = await get<{ data: { data: { content: Hit }[]; total: number; last_page: number }; aggs?: Aggs }>(source, 'products', [
    ['q', q],
    ['paginate', 'true'],
    ['active', 'true'],
    ['aggs', 'true'],
    ['include', 'id,name,slug,image_url,price,discount_price'],
    ['limit', String(limit)],
    ['page', String(page)],
    ...(sort_by && ORDER[sort_by] ? [['sort', ORDER[sort_by]] as [string, string]] : []),
    ...(filters.categories_name ?? []).map((name): [string, string] => ['categories_name[]', name]),
    ...(filters.brand_name ?? []).map((name): [string, string] => ['brand_name[]', name]),
    ...(attributes ? [['attributes', attributes] as [string, string]] : []),
  ])

  return { hits: data.data.map((hit) => hit.content), total: data.total, pages: data.last_page, facets: facets(aggs ?? {}, { ...FACET_LABELS, ...labels }) }
}

function facets({ categories = [], brands, attributes = [] }: Aggs, t: FacetLabels): Facet[] {
  const options = (buckets: Bucket[], value = (key: string) => key) =>
    buckets.map(({ key, doc_count }) => ({ value: value(key), label: key, count: doc_count }))

  return usefulGroups([
    { param: 'categories_name', label: t.categories, options: options(categories) },
    { param: 'brand_name', label: t.brand, options: options(brands?.buckets ?? []) },
    ...attributes.map(({ key, values }) => ({
      param: 'attributes' as const,
      label: key,
      options: options(values.buckets, (value) => `${key}:${value}`),
    })),
  ])
}

// Marca única não é filtro: não haveria o que escolher.
export const usefulGroups = (groups: Facet[]) =>
  groups.filter(({ param, options }) => options.length > (param.startsWith('brand') ? 1 : 0))

// É o preço de cadastro: o serviço de busca não conhece as promoções da loja.
export const hitPrices = ({ price, discount_price }: Hit): Prices => ({
  price: discount_price || price,
  price_sale: price,
  has_promotion: discount_price > 0 && discount_price < price,
  percent_discount: discount_price > 0 ? (1 - discount_price / price) * 100 : 0,
})
