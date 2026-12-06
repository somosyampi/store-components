import type { RichText } from './rich-text'

export const OFFER_ID = 'comprar'

export type OfferSettings = {
  title?: string
  button?: string
  after_add?: 'checkout' | 'cart'
  low_stock?: number
  show_installments?: boolean
  show_rating?: boolean
  show_cashback?: boolean
  cashback_format?: 'auto' | 'percent' | 'value'
  show_tiers?: boolean
  show_spend?: boolean
  show_kits?: boolean
}

// O botão do kit leva o texto do caminho que segue: comprar direto ou pôr no carrinho.
export const kitTexts = <Labels extends { addKit: string; buyKit: string }>(labels: Labels, direct: boolean) => ({ ...labels, add: direct ? labels.buyKit : labels.addKit })

export type CountdownSettings = { mode?: 'daily' | 'date'; ends_at?: string | null; title?: string; ended?: 'hide' | 'text'; ended_text?: string }

export type VisitorsSettings = { min?: number; max?: number; text?: string }

export type GuaranteesSettings = { title?: string; items?: { icon?: string; title?: string; text?: string }[] }

export type FaqSettings = { title?: string; items?: { question?: string; answer?: RichText }[] }

export type StorySettings = { image?: { url: string; alt?: string } | null; image_position?: 'left' | 'right'; title?: string; text?: RichText; button?: string }

const DAY = 86_400_000
// ponytail: o horário de Brasília fixo, sem horário de verão desde 2019; uma loja em outro fuso pede o fuso dela.
const BRASILIA = 3 * 3_600_000

export function countdownEnd({ mode = 'daily', ends_at }: CountdownSettings, now: number): number | null {
  if (mode === 'daily') return Math.floor((now - BRASILIA) / DAY) * DAY + DAY + BRASILIA
  const end = ends_at ? Date.parse(ends_at) : Number.NaN
  return Number.isFinite(end) ? end : null
}

export function timeLeft(end: number, now: number) {
  const total = Math.ceil((end - now) / 1000)
  if (total <= 0) return null
  return { days: Math.floor(total / 86_400), hours: Math.floor(total / 3600) % 24, minutes: Math.floor(total / 60) % 60, seconds: total % 60 }
}

const inBrasilia = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', ...options })

export const endsAt = (end: number) => ({
  date: inBrasilia({ day: '2-digit', month: '2-digit' }).format(end),
  time: inBrasilia({ hour: '2-digit', minute: '2-digit' }).format(end),
})

export function visitorsNext({ min = 1, max = min }: VisitorsSettings, current?: number, random = Math.random) {
  const low = Math.max(1, Math.min(min, max))
  const high = Math.max(low, min, max)
  const next = current === undefined ? low + random() * (high - low + 1) : current - 2 + random() * 5
  return Math.min(high, Math.max(low, Math.floor(next)))
}
