import { listAllProducts, listCityProductIds } from "@lib/analytics/catalog"
import { DEFAULT_COUNTRY, SITE_URL } from "@lib/analytics/config"
import { plainText, productUrl, variantInStock, variantPrice } from "@lib/analytics/product-seo"

// Google Merchant Center product feed (RSS 2.0 + g: namespace).
//
//   GET /api/feeds/google-merchant
//
// Register it in Merchant Center → Products → Feeds → Add → "Scheduled
// fetch", daily. It powers Shopping ads and Performance Max.
//
// One item per variant (grouped by item_group_id when a product has
// several). Items without a price or an image are left out — Google
// disapproves both — and so are products not sold in any delivery city,
// which a shopper who has picked a city would find as "not found". Price and stock come from the same fields the product
// page and its JSON-LD use (lib/analytics/product-seo), so the feed and the
// landing page agree.
//
// custom_label_0 is the range (Whole Foods, Groceries, Gadgets…) and
// custom_label_1 a price band, so campaigns can bid on each separately.

export const revalidate = 3600

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

const tag = (name: string, value: string | number | null | undefined) =>
  value === null || value === undefined || value === "" ? "" : `<g:${name}>${esc(String(value))}</g:${name}>`

const priceBand = (n: number) =>
  n < 5_000 ? "under-5k" : n < 25_000 ? "5k-25k" : n < 100_000 ? "25k-100k" : n < 500_000 ? "100k-500k" : "500k-plus"

export async function GET() {
  let products: Awaited<ReturnType<typeof listAllProducts>> = []
  let inCities: Set<string> | null = null
  try {
    ;[products, inCities] = await Promise.all([
      listAllProducts(DEFAULT_COUNTRY),
      listCityProductIds(DEFAULT_COUNTRY),
    ])
  } catch (err) {
    // A failed fetch must not publish an empty feed: Merchant Center would
    // take every product down. A 503 makes it keep the last good copy.
    console.error("[merchant-feed] catalog fetch failed", err)
    return new Response("Catalog unavailable", { status: 503 })
  }

  const items: string[] = []
  for (const p of products) {
    if (!p.handle || (inCities && !inCities.has(p.id))) continue
    const images = [p.thumbnail, ...(p.images ?? []).map((i) => i.url)].filter(
      (u, i, all): u is string => !!u && all.indexOf(u) === i
    )
    if (!images.length) continue
    const variants = (p.variants ?? []).filter((v) => variantPrice(v) !== null)
    const many = variants.length > 1
    const range = p.collection?.title?.trim() || ""
    const category = (p as any).categories?.[0]?.name as string | undefined
    const description = plainText(p.description) || p.title || ""

    for (const v of variants as any[]) {
      const price = variantPrice(v)!
      const title = many && v.title && v.title !== p.title ? `${p.title} – ${v.title}` : p.title
      const link = many ? `${productUrl(p.handle)}?v_id=${v.id}` : productUrl(p.handle)
      items.push(
        [
          "<item>",
          tag("id", v.id),
          tag("title", plainText(title, 150)),
          tag("description", description),
          tag("link", link),
          tag("image_link", images[0]),
          ...images.slice(1, 11).map((u) => tag("additional_image_link", u)),
          tag("availability", variantInStock(v) ? "in_stock" : "out_of_stock"),
          tag("price", `${price.toFixed(2)} ${(v.calculated_price?.currency_code ?? "ngn").toUpperCase()}`),
          tag("brand", (p.metadata as any)?.brand || "CeedMart"),
          tag("condition", "new"),
          v.barcode ? tag("gtin", v.barcode) : tag("identifier_exists", "no"),
          v.sku ? tag("mpn", v.sku) : "",
          many ? tag("item_group_id", p.id) : "",
          tag("product_type", [range, category].filter(Boolean).join(" > ")),
          tag("custom_label_0", range),
          tag("custom_label_1", priceBand(price)),
          "</item>",
        ].join("")
      )
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>CeedMart</title>
<link>${esc(SITE_URL)}</link>
<description>CeedMart product feed</description>
${items.join("\n")}
</channel>
</rss>`

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  })
}
