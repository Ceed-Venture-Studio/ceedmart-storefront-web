import { Metadata } from "next"
import localFont from "next/font/local"
import { GoogleTags } from "@lib/analytics/components"
import { SITE_URL } from "@lib/analytics/config"
import "styles/globals.css"
import { DeliveryLocationProvider } from "@lib/context/delivery-location-context"

const gilroy = localFont({
  src: [
    {
      path: "../../gilroy/Gilroy-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../gilroy/Gilroy-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../gilroy/Gilroy-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../gilroy/Gilroy-Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../gilroy/Gilroy-ExtraBold.ttf",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-gilroy",
  display: "swap",
  fallback: [
    "Inter",
    "-apple-system",
    "BlinkMacSystemFont",
    "Segoe UI",
    "sans-serif",
  ],
})

// Canonical and Open Graph URLs resolve against the public domain, not the
// Cloud Run address production builds use for NEXT_PUBLIC_BASE_URL —
// otherwise Google indexes ceedmart-storefront-….run.app as the original.
// Search Console's HTML-tag ownership check reads `verification.google`.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mode="light" className={gilroy.variable}>
      <body className="font-sans">
        {/* Sits at the root, not in (main), so the (checkout) route group can
            read the chosen delivery city too. */}
        <DeliveryLocationProvider>
          <main className="relative">{props.children}</main>
        </DeliveryLocationProvider>
        {/* GA4 + Google Ads, after the content (lib/analytics). Renders
            nothing when no tag id was set at build time. */}
        <GoogleTags />
      </body>
    </html>
  )
}
