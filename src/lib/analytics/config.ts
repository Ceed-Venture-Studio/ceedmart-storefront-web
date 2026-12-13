// Google tag ids. All NEXT_PUBLIC_, so they are inlined into the client
// bundle AT BUILD TIME (Dockerfile ARG + cloudbuild.yaml substitution) —
// setting them on the Cloud Run service afterwards does nothing.
//
// Unset means the tag is not rendered at all, which keeps local development
// and preview builds out of the production data.

/** GA4 measurement id, G-XXXXXXXXXX (GA4 → Admin → Data streams). */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || ""

/** Google Ads tag id, AW-XXXXXXXXXX (Ads → Goals → Conversions → Tag). */
export const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || ""

/**
 * Conversion labels from Google Ads (the part after the slash in
 * send_to: "AW-123/AbC-dEf"). Optional: without them the GA4 key events
 * `purchase` and `whatsapp_click` can still be imported into Google Ads
 * (Goals → Conversions → Import → GA4). The native labels are better —
 * faster reporting and enhanced conversions — once the Ads account exists.
 */
export const ADS_PURCHASE_LABEL = process.env.NEXT_PUBLIC_ADS_PURCHASE_LABEL || ""
export const ADS_WHATSAPP_LABEL = process.env.NEXT_PUBLIC_ADS_WHATSAPP_LABEL || ""

/**
 * The public address of the shop, for canonical URLs, the sitemap and the
 * Merchant Center feed. Deliberately separate from NEXT_PUBLIC_BASE_URL,
 * which production builds set to the Cloud Run address.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://ceedmart.com").replace(/\/$/, "")

export const DEFAULT_COUNTRY = process.env.NEXT_PUBLIC_DEFAULT_REGION || "ng"
