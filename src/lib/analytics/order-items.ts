import type { GaItem } from "./events"

// Cart and order lines as GA4 items. Shared by checkout and the order
// confirmation page; plain data in, plain data out, so it runs on the server
// and only serialisable props reach the client trackers.

type Line = {
  product_id?: string | null
  variant_id?: string | null
  product_title?: string | null
  title?: string | null
  variant_title?: string | null
  product_collection?: string | null
  unit_price?: number | null
  quantity?: number | null
}

export const linesToGaItems = (lines: Line[] | null | undefined): GaItem[] =>
  (lines ?? []).map((l) => ({
    item_id: l.product_id ?? l.variant_id ?? "",
    item_name: l.product_title ?? l.title ?? "",
    ...(l.variant_title && l.variant_title !== (l.product_title ?? l.title)
      ? { item_variant: l.variant_title }
      : {}),
    ...(l.product_collection ? { item_category: l.product_collection } : {}),
    ...(typeof l.unit_price === "number" ? { price: l.unit_price } : {}),
    quantity: l.quantity ?? 1,
  }))
