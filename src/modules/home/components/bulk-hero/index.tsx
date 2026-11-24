import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SearchBar from "@modules/home/components/search-bar"

import HeroCards from "@modules/home/components/hero-cards"
import type { HeroCard } from "../../../../types/banner"

/**
 * Bulk-first hero.
 *
 * Deliberately NOT Faire's "sign up to unlock wholesale pricing" pattern —
 * Ceedmart shows one public price per product with visible quantity breaks,
 * so there is nothing to unlock and claiming otherwise would be a bait.
 * The promise here is transparency: the price drops as the quantity rises,
 * and you can see that before you sign in.
 *
 * This is the fallback: the home page shows it only while no Home Hero
 * slide is active in admin → Banners. The cards under it are the same
 * editable list the carousel uses.
 */
export default function BulkHero({ cards }: { cards: HeroCard[] }) {
  return (
    <section className="relative w-full overflow-hidden bg-ceedmart-navy">
      {/* Depth: soft gold bloom + faint grid, no external assets */}
      <div className="absolute inset-0" aria-hidden>
        <div className="absolute -top-32 -right-24 w-[32rem] h-[32rem] rounded-full bg-ceedmart-gold/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 w-[28rem] h-[28rem] rounded-full bg-ceedmart-navy-light/40 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      <div className="content-container relative py-14 small:py-24">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ceedmart-gold/15 text-ceedmart-gold text-xs font-semibold uppercase tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-ceedmart-gold" />
            Wholesale &amp; bulk supply
          </span>

          <h1 className="mt-5 text-white text-4xl small:text-6xl font-bold leading-[1.05] tracking-tight">
            Buy in bulk.
            <br />
            <span className="text-ceedmart-gold">Pay less per unit.</span>
          </h1>

          <p className="mt-5 text-white/75 text-base small:text-xl leading-relaxed max-w-xl">
            Foods, solar, security and IT — supplied at quantity to
            restaurants, retailers, installers and offices across Nigeria.
            Prices drop as your order grows, and you can see every break
            before you buy.
          </p>

          <div className="mt-8 max-w-xl">
            <SearchBar />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <LocalizedClientLink
              href="/store"
              className="px-6 py-3 rounded-full bg-ceedmart-gold text-ceedmart-navy text-sm font-bold hover:brightness-95 transition-all"
            >
              Browse the catalogue
            </LocalizedClientLink>
            <LocalizedClientLink
              href="/solar"
              className="px-6 py-3 rounded-full border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-all"
            >
              Get a solar estimate
            </LocalizedClientLink>
          </div>
        </div>

        {/* Service promises + a direct line to support (admin → Banners). */}
        <HeroCards cards={cards} className="mt-12 small:mt-16" />
      </div>
    </section>
  )
}
