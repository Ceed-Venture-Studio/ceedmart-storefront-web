import { Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"

import { listCategories } from "@lib/data/categories"
import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { retrieveCart } from "@lib/data/cart"
import { listListingPolicies } from "@lib/data/listing-policy"
import { targetsFromProducts, policyForProduct } from "@lib/util/fulfilment-groups"
import { SUPPORT_WHATSAPP_NUMBER } from "@lib/data/delivery-locations"
import { jsonLdString, variantInStock, variantPrice } from "@lib/analytics/product-seo"
import { SITE_URL } from "@lib/analytics/config"
import { canonical } from "@lib/seo/copy"
import { GUIDES, MOVED_GUIDES, getGuide, naira, type GuideStats } from "@lib/seo/landing-pages"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductCard from "@modules/products/components/product-card"

// Guide pages — see lib/seo/landing-pages.ts. Prices are read live, so the
// page is regenerated at most hourly.
export const revalidate = 3600

type Props = { params: Promise<{ countryCode: string; slug: string }> }

/** A guide that moved answers with a permanent redirect to its new address. */
function redirectIfMoved(countryCode: string, slug: string) {
  const to = MOVED_GUIDES[slug]
  if (to) permanentRedirect(`/${countryCode}/guides/${to}`)
}

export function generateStaticParams() {
  return GUIDES.map((g) => ({ countryCode: "ng", slug: g.slug }))
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug, countryCode } = await props.params
  redirectIfMoved(countryCode, slug)
  const g = getGuide(slug)
  if (!g) notFound()
  return {
    title: g.title,
    description: g.description,
    alternates: { canonical: canonical(`/guides/${g.slug}`, countryCode) },
    openGraph: { title: g.title, description: g.description, type: "article" },
  }
}

const FIELDS =
  "*variants.calculated_price,+variants.inventory_quantity,+variants.manage_inventory,+variants.allow_backorder,*variants.images,+metadata,+tags"

async function loadProducts(countryCode: string, handles: string[], words?: string[]) {
  const cats = (
    await Promise.all(handles.map((handle) => listCategories({ handle, fields: "id" })))
  ).flat()
  const ids = cats.map((c) => c.id)
  if (!ids.length) return []
  const { response } = await listProducts({
    countryCode,
    queryParams: { category_id: ids, limit: 100, fields: FIELDS } as any,
  })
  const match = (t: string) => !words?.length || words.some((w) => t.toLowerCase().includes(w))
  return response.products.filter(
    (p) => match(p.title ?? "") && (p.variants ?? []).some((v) => variantPrice(v) !== null)
  )
}

/** "Mango Rice — 50kg" — but when the variant title already names the
 *  product ("Maharani Basmati Rice-1kg"), just the variant title. */
function variantName(product: string, variant: string | null | undefined, count: number) {
  const v = (variant ?? "").trim()
  if (count < 2 || !v || v === product || v.toLowerCase() === "default variant") return product
  const first = product.split(/\s+/)[0]?.toLowerCase()
  return first && v.toLowerCase().startsWith(first) ? v : `${product} — ${v}`
}

export default async function GuidePage(props: Props) {
  const { slug, countryCode } = await props.params
  redirectIfMoved(countryCode, slug)
  const g = getGuide(slug)
  if (!g) notFound()

  const [products, region, cart] = await Promise.all([
    loadProducts(countryCode, g.categories, g.titleIncludes),
    getRegion(countryCode),
    retrieveCart().catch(() => null),
  ])
  if (!region) notFound()

  const byProduct = g.rows === "product"
  const rows = products
    .flatMap((p) => {
      const priced = (p.variants ?? []).filter((v) => variantPrice(v) !== null) as any[]
      const title = (p.title ?? "").trim()
      if (byProduct) {
        // One row per product at its lowest price, "from" when sizes differ.
        const prices = priced.map((v) => variantPrice(v)!)
        const min = Math.min(...prices)
        return [{
          key: p.id,
          handle: p.handle!,
          name: title,
          price: min,
          from: prices.some((x) => x !== min),
          inStock: priced.some((v) => variantInStock(v)),
        }]
      }
      return priced.map((v) => ({
        key: v.id as string,
        handle: p.handle!,
        name: variantName(title, v.title, priced.length),
        price: variantPrice(v)!,
        from: false,
        inStock: variantInStock(v),
      }))
    })
    .sort((a, b) => (byProduct ? a.name.localeCompare(b.name) : a.price - b.price))

  const prices = rows.map((r) => r.price)
  const stats: GuideStats = {
    min: prices.length ? Math.min(...prices) : 0,
    max: prices.length ? Math.max(...prices) : 0,
    products: products.length,
  }
  const faqs = rows.length ? g.faqs(stats) : []
  const policies = await listListingPolicies(targetsFromProducts(products as any))
  const today = new Date().toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  })
  const waHref = `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(g.whatsappText)}`
  const pageUrl = `${SITE_URL}${canonical(`/guides/${g.slug}`, countryCode)}`

  const jsonLd = [
    faqs.length && {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "CeedMart", item: `${SITE_URL}/${countryCode}` },
        { "@type": "ListItem", position: 2, name: g.h1, item: pageUrl },
      ],
    },
  ].filter(Boolean)

  return (
    <div className="content-container py-8 small:py-12 flex flex-col gap-10 max-w-5xl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />

      <header className="flex flex-col gap-4">
        <h1 className="text-3xl small:text-4xl font-bold text-ceedmart-navy">{g.h1}</h1>
        {g.intro.map((para, i) => (
          <p key={i} className="text-base text-grey-70 leading-relaxed max-w-3xl">
            {para}
          </p>
        ))}
        <div className="flex flex-wrap gap-3 pt-1">
          <LocalizedClientLink
            href={g.shopHref}
            className="inline-flex items-center rounded-full bg-ceedmart-navy text-white px-5 py-2.5 text-sm font-semibold hover:opacity-90"
          >
            {g.shopLabel}
          </LocalizedClientLink>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            data-wa-placement={`guide:${g.slug}`}
            className="inline-flex items-center rounded-full border border-green-600 text-green-700 px-5 py-2.5 text-sm font-semibold hover:bg-green-50"
          >
            Order on WhatsApp
          </a>
        </div>
      </header>

      {rows.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-bold text-ceedmart-navy">{g.tableHeading}</h2>
          <p className="text-sm text-grey-50">Updated {today}.</p>
          <div className="overflow-x-auto rounded-xl border border-grey-20">
            <table className="w-full text-sm">
              <thead className="bg-grey-5 text-left text-grey-60">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">Price</th>
                  <th className="px-4 py-3 font-semibold whitespace-nowrap">Availability</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.key} className="border-t border-grey-20">
                    <td className="px-4 py-3">
                      <LocalizedClientLink href={`/products/${r.handle}`} className="text-ceedmart-navy hover:underline">
                        {r.name}
                      </LocalizedClientLink>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold whitespace-nowrap">{r.from ? `from ${naira(r.price)}` : naira(r.price)}</td>
                    <td className={`px-4 py-3 whitespace-nowrap ${r.inStock ? "text-green-700" : "text-grey-50"}`}>
                      {r.inStock ? "In stock" : "Out of stock"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-grey-50">{g.priceNote}</p>
        </section>
      )}

      {products.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold text-ceedmart-navy">Order now</h2>
          <div className="grid grid-cols-2 small:grid-cols-3 medium:grid-cols-4 gap-4">
            {products.slice(0, 12).map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                region={region}
                cartLineItems={cart?.items}
                policy={policyForProduct(p as any, policies)}
              />
            ))}
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold text-ceedmart-navy">Frequently asked questions</h2>
          <div className="flex flex-col divide-y divide-grey-20 border-y border-grey-20">
            {faqs.map((f) => (
              <div key={f.q} className="py-4">
                <h3 className="font-semibold text-grey-90">{f.q}</h3>
                <p className="text-grey-70 mt-1 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {g.related.length > 0 && (
        <nav className="flex flex-col gap-2" aria-label="Related guides">
          <h2 className="text-lg font-bold text-ceedmart-navy">Related</h2>
          <ul className="flex flex-wrap gap-2">
            {g.related.map((s) => {
              const r = getGuide(s)
              return r ? (
                <li key={s}>
                  <LocalizedClientLink
                    href={`/guides/${r.slug}`}
                    className="inline-block rounded-full bg-grey-5 border border-grey-20 px-4 py-2 text-sm text-grey-80 hover:border-ceedmart-navy"
                  >
                    {r.h1}
                  </LocalizedClientLink>
                </li>
              ) : null
            })}
          </ul>
        </nav>
      )}
    </div>
  )
}
