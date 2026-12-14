import { HttpTypes } from "@medusajs/types"
import { NextRequest, NextResponse } from "next/server"

const BACKEND_URL = process.env.MEDUSA_BACKEND_URL
const PUBLISHABLE_API_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
const DEFAULT_REGION = process.env.NEXT_PUBLIC_DEFAULT_REGION || "us"

const regionMapCache = {
  regionMap: new Map<string, HttpTypes.StoreRegion>(),
  regionMapUpdated: Date.now(),
}

async function getRegionMap(cacheId: string) {
  const { regionMap, regionMapUpdated } = regionMapCache

  if (!BACKEND_URL) {
    throw new Error(
      "Middleware.ts: Error fetching regions. Did you set up regions in your Medusa Admin and define a MEDUSA_BACKEND_URL environment variable? Note that the variable is no longer named NEXT_PUBLIC_MEDUSA_BACKEND_URL."
    )
  }

  if (
    !regionMap.keys().next().value ||
    regionMapUpdated < Date.now() - 3600 * 1000
  ) {
    // Fetch regions from Medusa. We can't use the JS client here because middleware is running on Edge and the client needs a Node environment.
    let response: Response

    try {
      response = await fetch(`${BACKEND_URL}/store/regions`, {
        headers: {
          "x-publishable-api-key": PUBLISHABLE_API_KEY!,
        },
        next: {
          revalidate: 3600,
          tags: [`regions-${cacheId}`],
        },
        cache: "force-cache",
      })
    } catch (error) {
      return null
    }

    if (!response.ok) {
      return null
    }

    const json = await response.json()
    const regions = json.regions

    if (!regions?.length) {
      return null
    }

    // Create a map of country codes to regions.
    regions.forEach((region: HttpTypes.StoreRegion) => {
      region.countries?.forEach((c) => {
        regionMapCache.regionMap.set(c.iso_2 ?? "", region)
      })
    })

    regionMapCache.regionMapUpdated = Date.now()
  }

  return regionMapCache.regionMap
}

/**
 * Fetches regions from Medusa and sets the region cookie.
 * @param request
 * @param response
 */
async function getCountryCode(
  request: NextRequest,
  regionMap: Map<string, HttpTypes.StoreRegion | number>
) {
  try {
    let countryCode

    const vercelCountryCode = request.headers
      .get("x-vercel-ip-country")
      ?.toLowerCase()

    const urlCountryCode = request.nextUrl.pathname.split("/")[1]?.toLowerCase()

    if (urlCountryCode && regionMap.has(urlCountryCode)) {
      countryCode = urlCountryCode
    } else if (vercelCountryCode && regionMap.has(vercelCountryCode)) {
      countryCode = vercelCountryCode
    } else if (regionMap.has(DEFAULT_REGION)) {
      countryCode = DEFAULT_REGION
    } else if (regionMap.keys().next().value) {
      countryCode = regionMap.keys().next().value
    }

    return countryCode
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error(
        "Middleware.ts: Error getting the country code. Did you set up regions in your Medusa Admin and define a MEDUSA_BACKEND_URL environment variable? Note that the variable is no longer named NEXT_PUBLIC_MEDUSA_BACKEND_URL."
      )
    }
  }
}

/**
 * Middleware to handle region selection and onboarding status.
 */
export async function middleware(request: NextRequest) {
  // www.ceedmart.com is mapped to the same service and used to serve a full
  // second copy of the shop. One permanent redirect to the bare domain keeps
  // every link, ad click and search signal on a single host.
  const host = request.headers.get("host")?.toLowerCase() ?? ""
  if (host.startsWith("www.")) {
    const url = new URL(request.nextUrl.pathname + request.nextUrl.search, `https://${host.slice(4)}`)
    return NextResponse.redirect(url, 301)
  }

  let redirectUrl = request.nextUrl.href

  let response = NextResponse.redirect(redirectUrl, 307)

  let cacheIdCookie = request.cookies.get("_medusa_cache_id")

  let cacheId = cacheIdCookie?.value || crypto.randomUUID()

  const regionMap = await getRegionMap(cacheId)

  if (!regionMap) {
    return new NextResponse(
      `<!DOCTYPE html>
<html>
<head><title>Service Unavailable</title></head>
<body style="font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#f9fafb">
  <div style="text-align:center;max-width:480px;padding:2rem">
    <h1 style="font-size:1.5rem;color:#111827;margin-bottom:0.5rem">Service Unavailable</h1>
    <p style="color:#6b7280;line-height:1.6">
      Unable to connect to the backend service at <code style="background:#f3f4f6;padding:2px 6px;border-radius:4px">${BACKEND_URL}</code>.
      Please ensure the Medusa server is running and try again.
    </p>
  </div>
</body>
</html>`,
      {
        status: 503,
        headers: {
          "content-type": "text/html; charset=utf-8",
          "retry-after": "30",
        },
      }
    )
  }

  // Static assets are served as-is and must never be region-redirected.
  //
  // This check has to come BEFORE the country-code test below, not after.
  // That test asks whether the first path segment CONTAINS the country
  // code, and "logo.png" contains "ng" — so every PNG in /public was
  // treated as a country-prefixed route and answered with a 307. Browsers
  // survive that (they follow it and carry the cookie), but next/image
  // fetches the source without one, gets the redirect, and renders
  // "Unable to optimize image and unable to fallback to upstream image".
  if (request.nextUrl.pathname.includes(".")) {
    return NextResponse.next()
  }

  const countryCode = await getCountryCode(request, regionMap)

  // Exact match on the first segment. `includes` would also match any
  // segment that merely contains the code — the bug above — and would let
  // /nigeria or /english resolve as a region prefix.
  const urlHasCountryCode =
    countryCode && request.nextUrl.pathname.split("/")[1] === countryCode

  // Referral capture — any ?ref=<code> in the URL sets a 30-day cookie
  // that server actions later stamp onto the cart's
  // metadata.ceedmart.partner_code. Sanity-limited to 32 chars so a bad
  // link can't blow the cookie.
  const refCode = request.nextUrl.searchParams.get("ref")?.trim().slice(0, 32) || null
  const setRefCookie = (r: NextResponse) => {
    if (refCode) {
      r.cookies.set("_ceedmart_ref", refCode, {
        maxAge: 60 * 60 * 24 * 30,
        path: "/",
        sameSite: "lax",
      })
    }
  }

  // if one of the country codes is in the url and the cache id is set, return next
  if (urlHasCountryCode && cacheIdCookie) {
    const next = NextResponse.next()
    setRefCookie(next)
    return next
  }

  // Country code in the URL but no cache id yet: serve the page now and set
  // the cookie on the same response.
  //
  // This used to answer with a 307 to the same URL carrying Set-Cookie.
  // Browsers keep the cookie and land on the page, but a client that does
  // not store cookies — Googlebot, AdsBot (Google's landing-page check for
  // ads), link previews — got the same redirect forever and never saw a
  // page. The id is also put on this request's cookies so the render that
  // follows tags its caches exactly as later requests will.
  if (urlHasCountryCode && !cacheIdCookie) {
    request.cookies.set("_medusa_cache_id", cacheId)
    const next = NextResponse.next({ request: { headers: request.headers } })
    next.cookies.set("_medusa_cache_id", cacheId, {
      maxAge: 60 * 60 * 24,
    })
    setRefCookie(next)
    return next
  }

  const redirectPath =
    request.nextUrl.pathname === "/" ? "" : request.nextUrl.pathname

  const queryString = request.nextUrl.search ? request.nextUrl.search : ""

  // If no country code is set, we redirect to the relevant region.
  if (!urlHasCountryCode && countryCode) {
    redirectUrl = `${request.nextUrl.origin}/${countryCode}${redirectPath}${queryString}`
    response = NextResponse.redirect(`${redirectUrl}`, 307)
  } else if (!urlHasCountryCode && !countryCode) {
    return new NextResponse(
      "No valid regions configured. Please set up regions with countries in your Medusa Admin.",
      { status: 500 }
    )
  }

  setRefCookie(response)
  return response
}

export const config = {
  matcher: [
    // robots.txt and sitemap.xml are served from the site root for Google;
    // without these exclusions they were redirected into /ng/… and 404'd.
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|images|assets|png|svg|jpg|jpeg|gif|webp).*)",
  ],
}
