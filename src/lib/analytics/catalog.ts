import "server-only"
import type { HttpTypes } from "@medusajs/types"
import { listProducts } from "@lib/data/products"
import { getWebLocationMap } from "@lib/data/web-locations"
import { DEFAULT_COUNTRY } from "./config"

// Every live product in the default catalog, for the sitemap and the
// Merchant Center feed. A crawler carries no location cookie, so this is the
// same catalog Googlebot sees on the product pages.

const PAGE = 100
const MAX_PAGES = 50 // 5,000 products — a guard, not a limit we expect to hit

const FIELDS =
  "*variants.calculated_price,+variants.inventory_quantity,+variants.manage_inventory,+variants.allow_backorder,+variants.sku,+metadata,*collection,*categories,*images"

export async function listAllProducts(
  countryCode = DEFAULT_COUNTRY,
  fields = FIELDS,
  salesChannelId?: string
): Promise<HttpTypes.StoreProduct[]> {
  const all: HttpTypes.StoreProduct[] = []
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { response, nextPage } = await listProducts({
      pageParam: page,
      countryCode,
      queryParams: {
        limit: PAGE,
        fields,
        order: "created_at",
        ...(salesChannelId ? { sales_channel_id: salesChannelId } : {}),
      } as any,
    })
    all.push(...response.products)
    if (!nextPage) break
  }
  return all
}

/**
 * Ids of products a shopper can buy in at least one delivery city, or null
 * when no cities are configured (then everything in the default catalog
 * counts). A shopper who has picked a city only sees that city's channel,
 * so an ad for a product linked to no city lands on "not found".
 */
export async function listCityProductIds(countryCode = DEFAULT_COUNTRY): Promise<Set<string> | null> {
  const map = await getWebLocationMap()
  const channels = Array.from(new Set((map?.locations ?? []).map((l) => l.sales_channel_id).filter(Boolean)))
  if (!channels.length) return null
  const lists = await Promise.all(channels.map((ch) => listAllProducts(countryCode, "id", ch)))
  return new Set(lists.flat().map((p) => p.id))
}
