import type { MetadataRoute } from "next"
import { SITE_URL } from "@lib/analytics/config"

// Served at /robots.txt (excluded from the country-code middleware).
// Private and transactional pages are kept out of the index; everything
// a shopper can land on from Google stays open.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/*/account", "/*/cart", "/*/checkout", "/*/order/", "/*/builds/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
