import { getHeroCards, listBanners } from "@lib/data/banners"
import BulkHero from "@modules/home/components/bulk-hero"
import HeroCards from "@modules/home/components/hero-cards"
import HomeHeroCarousel from "./carousel"

/**
 * Top of the home page.
 *
 * Active "Home Hero" banners from admin → Banners become a carousel, in
 * priority order. With none active (between campaigns, or before the first
 * is set up) the built-in bulk hero shows instead, so the page never opens
 * on an empty space. Both carry the same cards underneath, edited in admin →
 * Banners → Home hero cards.
 */
export default async function HomeHero() {
  const [slides, cards] = await Promise.all([listBanners("home_hero", 10), getHeroCards()])

  if (!slides.length) return <BulkHero cards={cards} />

  return (
    <HomeHeroCarousel slides={slides}>
      {cards.length > 0 && <HeroCards cards={cards} />}
    </HomeHeroCarousel>
  )
}
