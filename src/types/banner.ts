export type BannerSlot =
  | "home_hero"
  | "home_secondary"
  | "category_banner"
  | "promo_strip"
  | "product_sidebar"
  | "category_carousel"

export type Banner = {
  id: string
  slot: BannerSlot
  /** Desktop image (the only image for slots without a mobile one). */
  image_url: string
  image_width: number
  image_height: number
  /** Phone image — Home Hero only. Falls back to the desktop image. */
  mobile_image_url?: string | null
  mobile_image_width?: number | null
  mobile_image_height?: number | null
  link_url: string | null
  cta_1_label?: string | null
  cta_2_url?: string | null
  cta_2_label?: string | null
  /** Small badge above the headline — Home Hero only. */
  eyebrow?: string | null
  headline?: string | null
  /** Second, highlighted headline line — Home Hero only. */
  headline_highlight?: string | null
  subheadline?: string | null
  primary_color?: string | null
  secondary_color?: string | null
  alt_text: string | null
  priority: number
}

export type BannersResponse = {
  banners: Banner[]
}

/** Keep in step with HERO_CARD_ICONS in the backend (lib/banner/hero-cards). */
export type HeroCardIcon =
  | "delivery"
  | "support"
  | "plane"
  | "whatsapp"
  | "tag"
  | "shield"
  | "clock"
  | "star"

/** A card in the row under the home hero; edited in admin → Banners. */
export type HeroCard = {
  icon: HeroCardIcon
  title: string
  body: string | null
  link_url: string | null
  accent_color: string | null
}
