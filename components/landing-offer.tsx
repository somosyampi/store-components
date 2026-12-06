'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CART_TOKEN, checkoutCart, type Group, type Line } from '../lib/cart'
import { OFFER_ID, buyStraight, kitTexts, type OfferSettings } from '../lib/landing'
import type { Cashback, Kit, SpendTier, Tier } from '../lib/offers'
import type { Checkout, Flag, Image as Photo, Installment, Prices, Ratings, Sku, Variation } from '../lib/types'
import { KitOffer, type KitLabels } from './kit'
import { ProductView, type ProductViewLabels } from './product-view'
import { SpendTiers, type SpendTiersLabels } from './spend-tiers'

const LABELS = { add: 'Comprar agora', addKit: 'Adicionar kit ao carrinho', buyKit: 'Comprar o kit', failed: 'Não foi possível seguir para o checkout. Tente de novo.' }
export type LandingOfferLabels = typeof LABELS & ProductViewLabels & KitLabels & SpendTiersLabels

type Product = {
  name: string
  images: Photo[]
  prices: Prices
  installments?: Installment[]
  variations: Variation[]
  skus: Sku[]
  flags?: Flag[]
  tiers: Tier[]
  spend?: SpendTier[]
  kits: Kit[]
  rated?: { ratings: Pick<Ratings, 'average_rating' | 'total'> } | null
}

type Props = {
  settings: OfferSettings
  product: Product
  checkout: Checkout
  cashbacks?: Cashback[]
  sizes?: string
  kitSizes?: string
  thumb?: { width: number; height: number }
  labels?: Partial<LandingOfferLabels>
  children?: ReactNode
}

/** Classes: landing-offer e as de ProductView, SpendTiers e KitOffer. De uso geral: alert, button, button-ghost. */
export function LandingOffer({ settings, product, checkout, cashbacks = [], sizes, kitSizes, thumb, labels, children }: Props) {
  const t = { ...LABELS, ...labels, ...(settings.button && { add: settings.button }) }
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const direct = settings.after_add !== 'cart'
  const forKits = kitTexts(t, direct)
  const show = (key: keyof OfferSettings) => settings[key] !== false

  const leaving = useRef(new AbortController())

  // Voltar pelo histórico restaura a página com o botão ainda travado.
  useEffect(() => {
    const restored = (event: PageTransitionEvent) => event.persisted && setBusy(false)
    addEventListener('pageshow', restored)
    return () => removeEventListener('pageshow', restored)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    leaving.current = controller
    return () => controller.abort()
  }, [])

  async function buy(lines: Line[], group?: Group) {
    setBusy(true)
    setError('')
    const cart = checkoutCart(checkout, t.failed)
    const { left, error } = await buyStraight({
      add: () => cart.add(lines, group),
      announce: () => dispatchEvent(new Event('yampi:checkout')),
      go: () => location.assign(cart.checkoutUrl(true)),
      signal: leaving.current.signal,
    })
    if (error) setError(error)
    if (!left) {
      setBusy(false)
      // ponytail: o CartProvider relê o carrinho pelo aviso de outra aba, que pode ter ficado com a adição toda ou parte dela; dividir o carrinho de vez pede, no CartProvider, uma adição sem a gaveta.
      dispatchEvent(new StorageEvent('storage', { key: CART_TOKEN }))
    }
  }

  return (
    <section id={OFFER_ID} className="landing-offer">
      <ProductView
        name={settings.title || product.name}
        images={product.images}
        prices={show('show_installments') ? product.prices : { ...product.prices, installments: undefined }}
        variations={product.variations}
        skus={product.skus}
        tiers={show('show_tiers') ? product.tiers : []}
        flags={product.flags}
        ratings={show('show_rating') ? product.rated?.ratings : undefined}
        installments={show('show_installments') ? product.installments : undefined}
        cashbacks={show('show_cashback') ? cashbacks : []}
        cashbackFormat={settings.cashback_format}
        lowStock={settings.low_stock}
        sizes={sizes}
        thumb={thumb}
        labels={t}
        onBuy={direct ? buy : undefined}
        busy={busy}
      >
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        {show('show_spend') && product.spend && <SpendTiers tiers={product.spend} labels={t} />}
        {show('show_kits') &&
          product.kits.map((kit) => (
            <KitOffer
              key={kit.id}
              kit={kit}
              sizes={kitSizes}
              labels={forKits}
              action={
                direct ? (
                  <button className="button button-ghost" disabled={busy} onClick={() => buy(kit.items.map(({ skuId, quantity }) => ({ skuId, quantity })), { kit: kit.id })}>
                    {forKits.add}
                  </button>
                ) : undefined
              }
            />
          ))}
        {children}
      </ProductView>
    </section>
  )
}
