"use client"

import Script from "next/script"
import { useEffect, useRef } from "react"
import { ADS_ID, GA_ID } from "./config"
import {
  GaItem,
  isWhatsappHref,
  trackBeginCheckout,
  trackPurchase,
  trackViewItem,
  trackWhatsappClick,
} from "./events"

/**
 * One gtag.js load for both GA4 and Google Ads. Rendered after the page
 * content with afterInteractive, so it never delays first paint. GA4's
 * enhanced measurement picks up App Router's History API navigations, so
 * page_view fires on soft navigations without extra wiring.
 */
export function GoogleTags() {
  const primary = GA_ID || ADS_ID
  if (!primary) return null
  const configs = [
    GA_ID ? `gtag('config', ${JSON.stringify(GA_ID)});` : "",
    ADS_ID ? `gtag('config', ${JSON.stringify(ADS_ID)}, { allow_enhanced_conversions: true });` : "",
  ].join("\n")
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primary)}`}
        strategy="afterInteractive"
      />
      <Script id="google-tags" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
${configs}
(window.__gtagQueue || []).forEach(function (a) { gtag.apply(null, a); });
window.__gtagQueue = [];`}
      </Script>
      <WhatsappClickTracker />
    </>
  )
}

/**
 * Counts every tap on a WhatsApp link, wherever it is on the site (product
 * pages, cards, footer, cart, help) — one listener instead of a handler on
 * each of a dozen links, so a new WhatsApp button is tracked automatically.
 * `placement` is the nearest data-wa-placement, else the page path.
 */
function WhatsappClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a")
      if (!a || !isWhatsappHref(a.getAttribute("href"))) return
      const tagged = a.closest("[data-wa-placement]")?.getAttribute("data-wa-placement")
      trackWhatsappClick(tagged || window.location.pathname)
    }
    document.addEventListener("click", onClick, { capture: true })
    return () => document.removeEventListener("click", onClick, { capture: true })
  }, [])
  return null
}

/** Fires once per mount: a product page view. */
export function TrackViewItem({ item }: { item: GaItem }) {
  const sent = useRef<string | null>(null)
  useEffect(() => {
    if (sent.current === item.item_id) return
    sent.current = item.item_id
    trackViewItem(item)
  }, [item])
  return null
}

/** Fires once per mount: the shopper reached checkout. */
export function TrackBeginCheckout({ items, value }: { items: GaItem[]; value?: number }) {
  const sent = useRef(false)
  useEffect(() => {
    if (sent.current) return
    sent.current = true
    trackBeginCheckout(items, value)
  }, [items, value])
  return null
}

/** Fires once per order (see trackPurchase). */
export function TrackPurchase(props: Parameters<typeof trackPurchase>[0]) {
  const sent = useRef(false)
  useEffect(() => {
    if (sent.current) return
    sent.current = true
    trackPurchase(props)
  }, [props])
  return null
}
