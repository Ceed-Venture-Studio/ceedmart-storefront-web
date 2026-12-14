import type { MetadataRoute } from "next"
import { listAllProducts } from "@lib/analytics/catalog"
import { DEFAULT_COUNTRY, SITE_URL } from "@lib/analytics/config"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { GUIDES } from "@lib/seo/landing-pages"

// Served at /sitemap.xml (excluded from the country-code middleware).
// Rebuilt at most hourly; a backend hiccup yields the static pages rather
// than an error, so Google never sees the sitemap disappear.
export const revalidate = 3600

const base = `${SITE_URL}/${DEFAULT_COUNTRY}`

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const pages: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/store`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/store/wholefoods`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    ...["tech", "groceries", "cctv-access-control", "computer-accessories", "power-solutions", "solar-energy-power", "patio-furniture"].map(
      (d) => ({ url: `${base}/store/${d}`, lastModified: now, changeFrequency: "daily" as const, priority: 0.85 })
    ),
    ...GUIDES.map((g) => ({ url: `${base}/guides/${g.slug}`, lastModified: now, changeFrequency: "daily" as const, priority: 0.8 })),
    { url: `${base}/solar`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/careers`, changeFrequency: "weekly", priority: 0.3 },
  ]

  const [products, collections, categories] = await Promise.all([
    listAllProducts(DEFAULT_COUNTRY, "handle,updated_at").catch(() => []),
    listCollections({ fields: "handle,updated_at" }).then((r) => r.collections).catch(() => []),
    listCategories({ fields: "handle,updated_at" }).catch(() => []),
  ])

  for (const c of collections) {
    if (c.handle) pages.push({ url: `${base}/collections/${c.handle}`, changeFrequency: "daily", priority: 0.8 })
  }
  for (const c of categories) {
    if (c.handle) pages.push({ url: `${base}/categories/${c.handle}`, changeFrequency: "daily", priority: 0.7 })
  }
  for (const p of products) {
    if (!p.handle) continue
    pages.push({
      url: `${base}/products/${p.handle}`,
      ...(p.updated_at ? { lastModified: new Date(p.updated_at as any) } : {}),
      changeFrequency: "weekly",
      priority: 0.6,
    })
  }
  return pages
}
