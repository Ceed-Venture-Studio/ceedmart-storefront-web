import type { HttpTypes } from "@medusajs/types"
import { SITE_URL, DEFAULT_COUNTRY } from "./config"

// What Google reads about a product: the page's JSON-LD, its meta
// description, and the Merchant Center feed. One source so the three never
// disagree — Merchant Center rejects items whose feed price or stock differs
// from the landing page.

export const productUrl = (handle: string, countryCode = DEFAULT_COUNTRY) =>
  `${SITE_URL}/${countryCode}/products/${handle}`

/** Description as plain text, without HTML or runs of whitespace. */
export const plainText = (s: string | null | undefined, max = 5000): string => {
  const text = (s ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}

/** A meta description that says more than the title, ≤160 characters. */
export const metaDescription = (p: HttpTypes.StoreProduct): string => {
  const own = plainText(p.description, 160)
  if (own.length >= 50) return own
  const range = p.collection?.title ? ` ${p.collection.title}.` : ""
  return plainText(
    `Buy ${p.title} at CeedMart.${range} Bulk discounts, fast delivery in Port Harcourt, Lagos and Uyo.`,
    160
  )
}

export const variantPrice = (v: any): number | null =>
  typeof v?.calculated_price?.calculated_amount === "number" ? v.calculated_price.calculated_amount : null

export const variantInStock = (v: any): boolean =>
  v?.manage_inventory === false || v?.allow_backorder === true || (v?.inventory_quantity ?? 0) > 0

/** schema.org Product with one Offer per priced variant. */
export const productJsonLd = (p: HttpTypes.StoreProduct, countryCode = DEFAULT_COUNTRY) => {
  const url = productUrl(p.handle!, countryCode)
  const offers = (p.variants ?? [])
    .filter((v) => variantPrice(v) !== null)
    .map((v: any) => ({
      "@type": "Offer",
      sku: v.sku || v.id,
      price: variantPrice(v),
      priceCurrency: (v.calculated_price?.currency_code ?? "ngn").toUpperCase(),
      availability: variantInStock(v) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      url: (p.variants?.length ?? 0) > 1 ? `${url}?v_id=${v.id}` : url,
      seller: { "@type": "Organization", name: "CeedMart" },
    }))
  const images = [p.thumbnail, ...(p.images ?? []).map((i) => i.url)].filter(
    (u, i, all): u is string => !!u && all.indexOf(u) === i
  )
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    description: plainText(p.description) || p.title,
    url,
    ...(images.length ? { image: images.slice(0, 10) } : {}),
    brand: { "@type": "Brand", name: (p.metadata as any)?.brand || "CeedMart" },
    ...(p.collection?.title ? { category: p.collection.title } : {}),
    ...(offers.length ? { offers } : {}),
  }
}

/** Serialise for a <script type="application/ld+json">, safe against </script>. */
export const jsonLdString = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c")
