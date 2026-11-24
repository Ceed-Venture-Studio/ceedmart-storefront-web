"use server"

import { sdk } from "@lib/config"
import { getGlobalCacheOptions } from "./cookies"
import type {
  Banner,
  BannerSlot,
  BannersResponse,
  HeroCard,
} from "../../types/banner"
import { DEFAULT_HERO_CARDS } from "@modules/home/components/hero-cards/defaults"

const next = () => ({
  ...getGlobalCacheOptions("banners"),
  revalidate: 60,
})

export const listBanners = async (
  slot: BannerSlot,
  limit: number = 10
): Promise<Banner[]> => {
  try {
    const { banners } = await sdk.client.fetch<BannersResponse>(
      "/store/banners",
      {
        method: "GET",
        query: { slot, limit },
        next: next(),
      }
    )
    return banners ?? []
  } catch {
    return []
  }
}

/**
 * The cards under the home hero. The backend answers with the saved list or
 * its own defaults; if it cannot be reached, the same defaults are used here
 * so the home page never loses the row.
 */
export const getHeroCards = async (): Promise<HeroCard[]> => {
  try {
    const { cards } = await sdk.client.fetch<{ cards: HeroCard[] }>(
      "/store/banners/hero-cards",
      { method: "GET", next: next() }
    )
    return Array.isArray(cards) ? cards : DEFAULT_HERO_CARDS
  } catch {
    return DEFAULT_HERO_CARDS
  }
}
