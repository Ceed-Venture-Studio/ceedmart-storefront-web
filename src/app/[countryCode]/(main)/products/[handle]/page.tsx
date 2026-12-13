import { Metadata } from "next"
import { notFound } from "next/navigation"
import { listProducts } from "@lib/data/products"
import { getRegion, listRegions } from "@lib/data/regions"
import ProductTemplate from "@modules/products/templates"
import PreorderPanel from "@modules/products/components/preorder-panel"
import PreorderNotice from "@modules/products/components/preorder-panel/notice"
import { getPreorderOffer } from "@lib/data/preorder"
import { listListingPolicies } from "@lib/data/listing-policy"
import { policyForProduct, targetsFromProducts } from "@lib/util/fulfilment-groups"
import { HttpTypes } from "@medusajs/types"
import { TrackViewItem } from "@lib/analytics/components"
import { toGaItem } from "@lib/analytics/events"
import {
  jsonLdString,
  metaDescription,
  productJsonLd,
  productUrl,
} from "@lib/analytics/product-seo"

type Props = {
  params: Promise<{ countryCode: string; handle: string }>
  searchParams: Promise<{ v_id?: string }>
}

export async function generateStaticParams() {
  try {
    const countryCodes = await listRegions().then((regions) =>
      regions?.map((r) => r.countries?.map((c) => c.iso_2)).flat()
    )

    if (!countryCodes) {
      return []
    }

    const promises = countryCodes.map(async (country) => {
      const { response } = await listProducts({
        countryCode: country,
        queryParams: { limit: 100, fields: "handle" },
      })

      return {
        country,
        products: response.products,
      }
    })

    const countryProducts = await Promise.all(promises)

    return countryProducts
      .flatMap((countryData) =>
        countryData.products.map((product) => ({
          countryCode: countryData.country,
          handle: product.handle,
        }))
      )
      .filter((param) => param.handle)
  } catch (error) {
    console.error(
      `Failed to generate static paths for product pages: ${
        error instanceof Error ? error.message : "Unknown error"
      }.`
    )
    return []
  }
}

function getImagesForVariant(
  product: HttpTypes.StoreProduct,
  selectedVariantId?: string
) {
  if (!selectedVariantId || !product.variants) {
    return product.images
  }

  const variant = product.variants!.find((v) => v.id === selectedVariantId)
  if (!variant || !variant.images.length) {
    return product.images
  }

  const imageIdsMap = new Map(variant.images.map((i) => [i.id, true]))
  return product.images!.filter((i) => imageIdsMap.has(i.id))
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params
  const { handle } = params
  const region = await getRegion(params.countryCode)

  if (!region) {
    notFound()
  }

  const product = await listProducts({
    countryCode: params.countryCode,
    queryParams: { handle },
  }).then(({ response }) => response.products[0])

  if (!product) {
    notFound()
  }

  const description = metaDescription(product)
  return {
    title: `${product.title} | CeedMart`,
    description,
    alternates: { canonical: productUrl(product.handle!, params.countryCode) },
    openGraph: {
      title: `${product.title} | CeedMart`,
      description,
      url: productUrl(product.handle!, params.countryCode),
      images: product.thumbnail ? [product.thumbnail] : [],
    },
  }
}

export default async function ProductPage(props: Props) {
  const params = await props.params
  const region = await getRegion(params.countryCode)
  const searchParams = await props.searchParams

  const selectedVariantId = searchParams.v_id

  if (!region) {
    notFound()
  }

  const pricedProduct = await listProducts({
    countryCode: params.countryCode,
    queryParams: { handle: params.handle },
  }).then(({ response }) => response.products[0])

  // Checked before anything reads the product: a product that is not sold
  // in the visitor's location comes back empty here.
  if (!pricedProduct) {
    notFound()
  }

  const images = getImagesForVariant(pricedProduct, selectedVariantId)

  // Pre-order disclosure (BRD §6.3). Resolved server-side so the delivery
  // estimate and cost inclusions are in the initial HTML — a shopper must
  // be able to see this is a US pre-order before they interact with the buy
  // box, not after a client fetch settles.
  //
  // Feature-flagged off means getPreorderOffer 404s and this stays null, so
  // the page renders exactly as it does today.
  const policies = await listListingPolicies(
    targetsFromProducts([pricedProduct as any])
  )
  const policy = policyForProduct(pricedProduct as any, policies)

  const isPreorder = policy?.commerce_type === "preorder"

  const preorderOffer =
    isPreorder && policy.reference_id
      ? await getPreorderOffer(policy.reference_id)
      : null

  // The block appears whenever the LISTING is a pre-order, not only when the
  // offer happens to load. getPreorderOffer swallows every failure into null,
  // so a 404, an expired offer or one slow request used to remove the
  // disclosure entirely — leaving an ordinary buy box on an item that ships
  // from the US in weeks. The detail degrades; the fact does not.
  const preorderPanel = !isPreorder ? null : preorderOffer ? (
    <PreorderPanel offer={preorderOffer} />
  ) : (
    <PreorderNotice label={policy?.label} />
  )

  // Google: product rich results (price, stock) and the GA4 view_item event.
  const viewedVariant =
    pricedProduct.variants?.find((v) => v.id === selectedVariantId) ??
    pricedProduct.variants?.[0]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString(productJsonLd(pricedProduct, params.countryCode)),
        }}
      />
      <TrackViewItem item={toGaItem(pricedProduct as any, viewedVariant as any)} />
      <ProductTemplate
        product={pricedProduct}
        region={region}
        countryCode={params.countryCode}
        images={images}
        policy={policy}
        preorderPanel={preorderPanel}
      />
    </>
  )
}
