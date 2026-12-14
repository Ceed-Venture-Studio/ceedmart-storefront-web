import type { ReactNode } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { GUIDES, type Guide } from "@lib/seo/landing-pages"

/**
 * "Buying guides" row on the home page — one card per guide in
 * lib/seo/landing-pages. A swipeable rail on phones and tablets, a single
 * row of five from `small` up. Deliberately lighter than the "Shop by
 * range" tiles: white cards with a tinted icon, so the two sections don't
 * compete.
 */

const TONES: Record<Guide["card"]["tone"], { icon: string; eyebrow: string; ring: string }> = {
  food: {
    icon: "bg-wholefoods-bg text-wholefoods-dark",
    eyebrow: "text-wholefoods-dark",
    ring: "hover:border-wholefoods/50",
  },
  solar: {
    icon: "bg-amber-50 text-amber-600",
    eyebrow: "text-amber-700",
    ring: "hover:border-amber-400/60",
  },
  security: {
    icon: "bg-tech-bg text-ceedmart-navy",
    eyebrow: "text-ceedmart-navy",
    ring: "hover:border-ceedmart-navy/40",
  },
}

// 24px outline icons, drawn with currentColor.
const ICONS: Record<Guide["card"]["tone"], ReactNode> = {
  // A bowl of grain.
  food: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 11h18a9 9 0 0 1-18 0Zm4-3c0-1.5 1-2.5 2-3m3 3c0-2 1-3.5 2.5-4.5M16.5 8c.5-1 1.5-1.5 2.5-1.5"
    />
  ),
  // The sun.
  solar: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path
        strokeLinecap="round"
        d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
      />
    </>
  ),
  // A camera on a mount.
  security: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M4 7.5 16 4l2 6.5-12 3.5L4 7.5Zm14 1.2 3-.9m-12 6.4V20m-4 0h8"
    />
  ),
}

export default function BuyingGuides() {
  if (!GUIDES.length) return null

  return (
    <section className="w-full" aria-labelledby="buying-guides-heading">
      <div className="mb-6">
        <h2
          id="buying-guides-heading"
          className="text-2xl small:text-3xl font-bold text-grey-90 tracking-tight"
        >
          Buying guides
        </h2>
        <p className="mt-1.5 text-grey-60 text-sm small:text-base">
          Today&apos;s prices and delivery, at a glance.
        </p>
      </div>

      <ul className="flex small:grid small:grid-cols-5 gap-4 overflow-x-auto small:overflow-visible snap-x snap-mandatory scroll-px-4 small:scroll-px-0 scrollbar-hide -mx-4 px-4 small:mx-0 small:px-0 pb-2">
        {GUIDES.map((g) => {
          const tone = TONES[g.card.tone]
          return (
            <li key={g.slug} className="snap-start shrink-0 w-[72%] xsmall:w-[44%] small:w-auto">
              <LocalizedClientLink
                href={`/guides/${g.slug}`}
                className={`group h-full flex flex-col rounded-2xl border border-grey-20 bg-white p-5 shadow-sm hover:shadow-md transition-all ${tone.ring}`}
              >
                <span
                  className={`inline-flex items-center justify-center w-11 h-11 rounded-xl ${tone.icon}`}
                  aria-hidden
                >
                  <svg
                    className="w-6 h-6"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    {ICONS[g.card.tone]}
                  </svg>
                </span>

                <span className={`mt-4 text-xs font-semibold uppercase tracking-wide ${tone.eyebrow}`}>
                  {g.card.eyebrow}
                </span>
                <h3 className="mt-1 text-base font-bold leading-snug text-grey-90">
                  {g.card.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-grey-60 flex-1">
                  {g.card.blurb}
                </p>

                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ceedmart-navy">
                  Read guide
                  <svg
                    className="w-4 h-4 transition-transform group-hover:translate-x-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    aria-hidden
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                  </svg>
                </span>
              </LocalizedClientLink>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
