// GA4 / Google Ads events, fired from the browser.
//
// Every function is a no-op when no tag is loaded (local dev, previews) and
// never throws: analytics must not break a purchase.

import { ADS_ID, ADS_PURCHASE_LABEL, ADS_WHATSAPP_LABEL, GA_ID } from "./config"

const TAGGED = !!(GA_ID || ADS_ID)

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    __gtagQueue?: unknown[][]
  }
}

export type GaItem = {
  item_id: string
  item_name: string
  item_variant?: string
  item_category?: string
  price?: number
  quantity?: number
}

// Pages fire events from effects that run at hydration — before the
// afterInteractive tag script has defined gtag. Those calls wait in
// __gtagQueue and the tag's init script replays them after its config
// lines (components.tsx), so a product view on first load is not lost.
// With no tag on the page at all (ADS_ID and GA_ID unset) nothing is queued.
const gtag = (...args: unknown[]) => {
  try {
    if (typeof window === "undefined") return
    if (typeof window.gtag === "function") {
      window.gtag(...args)
    } else if (TAGGED) {
      ;(window.__gtagQueue ??= []).push(args)
    }
  } catch {
    // never let analytics break the page
  }
}

export const trackEvent = (name: string, params: Record<string, unknown> = {}) =>
  gtag("event", name, params)

const CURRENCY = "NGN"

const valueOf = (items: GaItem[]) =>
  Math.round(items.reduce((s, i) => s + (i.price ?? 0) * (i.quantity ?? 1), 0))

/** A product or variant as a GA4 item. Medusa v2 prices are in naira. */
export const toGaItem = (
  product: { id?: string; title?: string | null; collection?: { title?: string | null } | null },
  variant?: { id?: string; title?: string | null; calculated_price?: { calculated_amount?: number | null } | null } | null,
  quantity = 1
): GaItem => ({
  item_id: product.id ?? "",
  item_name: product.title ?? "",
  ...(variant?.title && variant.title !== product.title ? { item_variant: variant.title } : {}),
  ...(product.collection?.title ? { item_category: product.collection.title } : {}),
  ...(typeof variant?.calculated_price?.calculated_amount === "number"
    ? { price: variant.calculated_price.calculated_amount }
    : {}),
  quantity,
})

export const trackViewItem = (item: GaItem) =>
  trackEvent("view_item", { currency: CURRENCY, value: valueOf([item]), items: [item] })

export const trackAddToCart = (item: GaItem) =>
  trackEvent("add_to_cart", { currency: CURRENCY, value: valueOf([item]), items: [item] })

export const trackBeginCheckout = (items: GaItem[], value?: number) =>
  trackEvent("begin_checkout", { currency: CURRENCY, value: value ?? valueOf(items), items })

/**
 * The sale. Sent once per order: the confirmation page can be reloaded or
 * revisited from the account area, so the order id is remembered in the
 * browser and a repeat is dropped (GA4 also dedupes on transaction_id;
 * Google Ads does on the same id).
 */
export const trackPurchase = (p: {
  transactionId: string
  value: number
  shipping?: number
  tax?: number
  items: GaItem[]
  email?: string | null
  phone?: string | null
}) => {
  const key = `ga_purchase_${p.transactionId}`
  try {
    if (window.localStorage.getItem(key)) return
    window.localStorage.setItem(key, "1")
  } catch {
    // storage blocked: still send once for this page view
  }

  // Enhanced conversions: gtag hashes these in the browser before sending.
  const userData: Record<string, string> = {}
  if (p.email) userData.email = p.email.trim().toLowerCase()
  if (p.phone) userData.phone_number = normalisePhone(p.phone)
  if (Object.keys(userData).length) gtag("set", "user_data", userData)

  trackEvent("purchase", {
    transaction_id: p.transactionId,
    currency: CURRENCY,
    value: p.value,
    shipping: p.shipping,
    tax: p.tax,
    items: p.items,
  })
  if (ADS_ID && ADS_PURCHASE_LABEL) {
    trackEvent("conversion", {
      send_to: `${ADS_ID}/${ADS_PURCHASE_LABEL}`,
      value: p.value,
      currency: CURRENCY,
      transaction_id: p.transactionId,
    })
  }
}

/** A tap on any link that opens a WhatsApp chat with Ceedmart. */
export const trackWhatsappClick = (placement: string) => {
  trackEvent("whatsapp_click", { placement })
  if (ADS_ID && ADS_WHATSAPP_LABEL) {
    trackEvent("conversion", { send_to: `${ADS_ID}/${ADS_WHATSAPP_LABEL}` })
  }
}

/** E.164 for Nigerian numbers written locally (080…), as Google expects. */
export const normalisePhone = (raw: string): string => {
  const digits = raw.replace(/[^\d+]/g, "")
  if (digits.startsWith("+")) return digits
  if (digits.startsWith("234")) return `+${digits}`
  if (digits.startsWith("0") && digits.length === 11) return `+234${digits.slice(1)}`
  return digits
}

export const isWhatsappHref = (href: string | null | undefined): boolean =>
  !!href && /^(https?:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\/|whatsapp:)/i.test(href)
