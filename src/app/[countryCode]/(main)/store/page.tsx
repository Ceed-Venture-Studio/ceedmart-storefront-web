import { canonical } from "@lib/seo/copy"
import { Metadata } from "next"
import { Suspense } from "react"

import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { listProducts } from "@lib/data/products"
import { retrieveCart } from "@lib/data/cart"
import { getRegion } from "@lib/data/regions"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import RefinementList from "@modules/store/components/refinement-list"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import AdBanner from "@modules/home/components/ad-banner"
import SearchBar from "@modules/home/components/search-bar"
import CollectionsCarousel from "@modules/home/components/collections-carousel"
import CategoriesCarousel from "@modules/home/components/categories-carousel"
import InfiniteProductGrid from "@modules/home/components/infinite-product-grid"
import { listListingPolicies } from "@lib/data/listing-policy"
import { targetsFromProducts } from "@lib/util/fulfilment-groups"

export const metadata: Metadata = {
  alternates: { canonical: canonical("/store") },
  title: "Store | CeedMart",
  description:
    "Shop whole foods, electronics, solar systems, patio furniture and more at great prices on CeedMart.",
}

type Params = {
  searchParams: Promise<{
    sortBy?: SortOptions
    page?: string
    q?: string
    category_id?: string | string[]
    collection_id?: string | string[]
    tag_id?: string | string[]
  }>
  params: Promise<{
    countryCode: string
  }>
}

const toArray = (v: string | string[] | undefined) =>
  v === undefined ? [] : Array.isArray(v) ? v : [v]

export default async function StorePage(props: Params) {
  const params = await props.params
  const searchParams = await props.searchParams
  const { sortBy, page, q } = searchParams
  const { countryCode } = params

  const isSearching = !!q || toArray(searchParams.tag_id).length > 0
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"
  const categoryIds = toArray(searchParams.category_id)
  const collectionIds = toArray(searchParams.collection_id)
  const tagIds = toArray(searchParams.tag_id)

  // When searching, show filtered results with pagination + filter sidebar
  if (isSearching) {
    const [categoriesAll, collectionsAll] = await Promise.all([
      listCategories(),
      listCollections({ fields: "id,title,handle" }),
    ])

    return (
      <div className="content-container py-6 flex flex-col gap-6">
        <SearchBar initialQuery={q} />
        <div
          className="flex flex-col small:flex-row small:items-start"
          data-testid="category-container"
        >
          <RefinementList
            sortBy={sort}
            categories={categoriesAll || []}
            collections={collectionsAll?.collections || []}
          />
          <div className="w-full">
            <div className="mb-8 text-2xl-semi">
              <h1 data-testid="store-page-title">
                {q ? <>Search results for &ldquo;{q}&rdquo;</> : "Filtered products"}
              </h1>
            </div>
            <Suspense fallback={<SkeletonProductGrid />}>
              <PaginatedProducts
                sortBy={sort}
                page={pageNumber}
                countryCode={countryCode}
                q={q}
                categoryIds={categoryIds}
                collectionIds={collectionIds}
                tagIds={tagIds}
              />
            </Suspense>
          </div>
        </div>
      </div>
    )
  }

  // Default store view: rich browsing experience
  const [categories, collectionsData, productsData, region, cart] =
    await Promise.all([
      listCategories(),
      listCollections({ fields: "*products" }),
      listProducts({
        pageParam: 1,
        countryCode,
        queryParams: { limit: 12 },
      }),
      getRegion(countryCode),
      retrieveCart().catch(() => null),
    ])

  const topLevelCategories = (categories || [])
    .filter((c) => !c.parent_category)
    .map((c) => ({
      id: c.id,
      name: c.name,
      handle: c.handle,
    }))

  const collections = collectionsData?.collections || []
  const { products } = productsData.response
  const hasMore = productsData.nextPage !== null

  // Commerce type for the first page, resolved server-side so a pre-order is
  // badged in the initial HTML. Later pages fetch their own inside the grid.
  const initialPolicies = await listListingPolicies(
    targetsFromProducts(products as any)
  )

  if (!region) return null

  return (
    <div className="content-container py-6 flex flex-col gap-2">
      {/* The page's visible headings start at the banners; search engines
          and screen readers still need one H1 saying what the page is. */}
      <h1 className="sr-only">
        Shop foodstuff, groceries, solar, CCTV and computers in bulk
      </h1>
      <AdBanner />

      <div className="my-4">
        <SearchBar />
      </div>

      <CollectionsCarousel collections={collections} />

      <CategoriesCarousel categories={topLevelCategories} />

      <section className="mt-8">
        <h2 className="text-lg font-bold text-grey-90 mb-6">All Products</h2>
        <InfiniteProductGrid
          initialPolicies={initialPolicies}
          initialProducts={products}
          initialHasMore={hasMore}
          countryCode={countryCode}
          region={region}
          cartLineItems={cart?.items ?? []}
        />
      </section>
    </div>
  )
}
