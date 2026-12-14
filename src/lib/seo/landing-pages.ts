import { FREE_DELIVERY_THRESHOLD_NGN } from "@lib/data/delivery-locations"

// Guide pages for searches people make when they're ready to buy ("bag of rice
// price in port harcourt", "solar cctv camera price"). Served at
// /<country>/guides/<slug> and listed in the sitemap.
//
// Every price on these pages is read from the live catalog when the page
// renders (revalidated hourly), so the copy never quotes a figure that can
// go stale: prose refers to the table, and the FAQ answers are built from
// the same numbers. Delivery promises come from lib/data/delivery-locations,
// the same source the location picker and footer use.

export type GuideStats = {
  /** Lowest and highest variant price shown in the table. */
  min: number
  max: number
  /** Number of products in the table. */
  products: number
}

export type Guide = {
  slug: string
  title: string
  description: string
  h1: string
  intro: string[]
  /** Products come from these categories (by handle, children included)… */
  categories: string[]
  /** …optionally narrowed to titles containing any of these words. */
  titleIncludes?: string[]
  tableHeading: string
  /** "variant": a row per pack size (narrow pages). "product": one row per
   *  product at its lowest price (broad pages, where a row per size would
   *  run to hundreds). */
  rows?: "variant" | "product"
  /** Shown under the table — where these prices apply. */
  priceNote: string
  /** The "shop all" button. */
  shopHref: string
  shopLabel: string
  /** Text pre-filled in the WhatsApp chat. */
  whatsappText: string
  faqs: (s: GuideStats) => { q: string; a: string }[]
  related: string[]
  /** The home-page card. */
  card: {
    eyebrow: string
    title: string
    blurb: string
    tone: "food" | "solar" | "security"
  }
}

export const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`

const FREE = naira(FREE_DELIVERY_THRESHOLD_NGN)
const FOOD_PRICE_NOTE =
  "Prices come from our live catalog for your delivery city — Port Harcourt and Uyo unless you've chosen another. Lagos prices can differ; pick Lagos as your delivery city to see them."
const TECH_PRICE_NOTE = "Prices are pulled from our live catalog and include the item only."

export const GUIDES: Guide[] = [
  {
    slug: "rice-price-port-harcourt",
    title: "Bag of Rice Price in Port Harcourt Today | CeedMart",
    description:
      "Today's price for a bag of rice in Port Harcourt — Mango, Kwik, Big Bull and basmati, from the bag down to smaller packs. Same-day delivery in PH.",
    h1: "Bag of rice price in Port Harcourt",
    intro: [
      "Here is what a bag of rice costs on CeedMart today, brand by brand and size by size. The table updates from our catalog, so the prices you see are the prices you pay at checkout.",
      `We deliver rice the same day in Port Harcourt and the next day in Uyo. Delivery is free on orders over ${FREE}.`,
    ],
    categories: ["grains-staples"],
    titleIncludes: ["rice"],
    tableHeading: "Rice prices today",
    priceNote: FOOD_PRICE_NOTE,
    shopHref: "/categories/grains-staples",
    shopLabel: "Shop all grains & staples",
    whatsappText: "Hello CeedMart, I'd like to order a bag of rice in Port Harcourt.",
    faqs: (s) => [
      {
        q: "How much is a bag of rice in Port Harcourt today?",
        a: `On CeedMart, rice currently ranges from ${naira(s.min)} to ${naira(s.max)} depending on the brand and pack size. The table above shows every option with today's price.`,
      },
      {
        q: "Do you deliver rice in Port Harcourt?",
        a: `Yes. Orders in Port Harcourt can be delivered the same day, and delivery is free on orders over ${FREE}.`,
      },
      {
        q: "Can I order rice in bulk?",
        a: "Yes. CeedMart is built for bulk buying — larger packs cost less per unit, and you can order several bags in one go online or on WhatsApp.",
      },
      {
        q: "Can I order on WhatsApp?",
        a: "Yes. Tap the WhatsApp button on this page and tell us the brand, size and quantity you want.",
      },
    ],
    related: ["foodstuff-delivery-port-harcourt", "foodstuff-supplier-uyo"],
    card: {
      eyebrow: "Price guide",
      title: "Rice prices in Port Harcourt",
      blurb: "Every brand and bag size with today's price.",
      tone: "food",
    },
  },
  {
    slug: "foodstuff-delivery-port-harcourt",
    title: "Foodstuff Delivery in Port Harcourt — Same Day | CeedMart",
    description:
      "Order foodstuff online in Port Harcourt: rice, garri, beans, fish, crayfish and more at bulk prices. Same-day delivery, free over ₦30,000.",
    h1: "Foodstuff delivery in Port Harcourt",
    intro: [
      "Buy your foodstuff online and have it delivered the same day anywhere we deliver in Port Harcourt. Rice, garri, beans, semovita, dry and frozen fish, crayfish, chicken and more, with bigger savings on bigger packs.",
      `Delivery is free on orders over ${FREE}. Order on the website or send us your list on WhatsApp.`,
    ],
    categories: ["grains-staples", "proteins-seafood", "oils-condiments", "soups-spices"],
    tableHeading: "Foodstuff prices today",
    rows: "product",
    priceNote: FOOD_PRICE_NOTE,
    shopHref: "/store/wholefoods",
    shopLabel: "Shop all whole foods",
    whatsappText: "Hello CeedMart, I'd like to order foodstuff for delivery in Port Harcourt.",
    faqs: (s) => [
      {
        q: "Do you deliver foodstuff the same day in Port Harcourt?",
        a: "Yes. Same-day delivery is available in Port Harcourt.",
      },
      {
        q: "How much is delivery?",
        a: `Delivery is free on orders over ${FREE}. Below that, the delivery fee is shown at checkout before you pay.`,
      },
      {
        q: "What foodstuff can I order?",
        a: `Grains and staples, proteins and seafood, oils and condiments, and soup ingredients — ${s.products} items are listed above with today's prices, and the full range is in our Whole Foods store.`,
      },
      {
        q: "Can I send my shopping list on WhatsApp?",
        a: "Yes. Tap the WhatsApp button, send your list, and we'll confirm prices and delivery.",
      },
    ],
    related: ["rice-price-port-harcourt", "foodstuff-supplier-uyo"],
    card: {
      eyebrow: "Same-day delivery",
      title: "Foodstuff delivery in PH",
      blurb: "Staples, fish and more, with same-day delivery.",
      tone: "food",
    },
  },
  {
    slug: "foodstuff-supplier-uyo",
    title: "Foodstuff Supplier in Uyo — Bulk Prices, Next-Day Delivery | CeedMart",
    description:
      "A foodstuff supplier for homes, restaurants and caterers in Uyo: rice, garri, beans, fish and more at bulk prices. Next-day delivery, free over ₦30,000.",
    h1: "Foodstuff supplier in Uyo",
    intro: [
      "CeedMart supplies foodstuff in bulk to homes, restaurants, caterers and offices in Uyo. Order rice, garri, beans, semovita, fish, crayfish and more online, and we deliver the next day.",
      `The more you buy, the less you pay per unit, and delivery is free on orders over ${FREE}.`,
    ],
    categories: ["grains-staples", "proteins-seafood", "oils-condiments", "soups-spices"],
    tableHeading: "Foodstuff prices today",
    rows: "product",
    priceNote: FOOD_PRICE_NOTE,
    shopHref: "/store/wholefoods",
    shopLabel: "Shop all whole foods",
    whatsappText: "Hello CeedMart, I'd like to order foodstuff for delivery in Uyo.",
    faqs: (s) => [
      {
        q: "Do you deliver foodstuff to Uyo?",
        a: "Yes. We deliver across Uyo, usually the next day.",
      },
      {
        q: "Do you supply restaurants and caterers?",
        a: "Yes. Bulk packs are priced lower per unit, and you can order everything in one delivery.",
      },
      {
        q: "How much is delivery to Uyo?",
        a: `Free on orders over ${FREE}. Below that, the fee is shown at checkout before you pay.`,
      },
      {
        q: "What can I order?",
        a: `Grains and staples, proteins and seafood, oils and condiments, and soup ingredients — the ${s.products} items above with today's prices, and more in our Whole Foods store.`,
      },
      {
        q: "Can I order on WhatsApp?",
        a: "Yes. Tap the WhatsApp button, send your list, and we'll confirm prices and delivery.",
      },
    ],
    related: ["foodstuff-delivery-port-harcourt", "rice-price-port-harcourt"],
    card: {
      eyebrow: "Next-day delivery",
      title: "Foodstuff supplier in Uyo",
      blurb: "Bulk prices for homes, restaurants and caterers.",
      tone: "food",
    },
  },
  {
    slug: "solar-cctv-camera-price-nigeria",
    title: "Solar CCTV Camera Price in Nigeria (4G & WiFi) | CeedMart",
    description:
      "Solar CCTV camera prices in Nigeria today: 4G and WiFi solar PTZ, dual-lens and triple-lens cameras that work without NEPA or internet cables.",
    h1: "Solar CCTV camera price in Nigeria",
    intro: [
      "A solar CCTV camera powers itself from its own panel, so it keeps recording through power cuts and can go where there's no electricity — gates, farms, sites and estates. 4G models need no internet cable; they record over a SIM.",
      "Below are the solar cameras we stock, with today's prices. Not sure which to pick? Chat with us on WhatsApp.",
    ],
    categories: ["cctv-cameras"],
    titleIncludes: ["solar"],
    tableHeading: "Solar CCTV camera prices today",
    priceNote: TECH_PRICE_NOTE,
    shopHref: "/store/cctv-access-control",
    shopLabel: "Shop all CCTV & security",
    whatsappText: "Hello CeedMart, I'd like advice on a solar CCTV camera.",
    faqs: (s) => [
      {
        q: "How much is a solar CCTV camera in Nigeria?",
        a: `The solar cameras we stock currently cost between ${naira(s.min)} and ${naira(s.max)}. Prices for each model are in the table above.`,
      },
      {
        q: "Does a solar CCTV camera work without light (NEPA)?",
        a: "Yes. It charges from its solar panel and runs on its battery, so it doesn't need mains power.",
      },
      {
        q: "4G or WiFi — which do I need?",
        a: "A 4G camera records and streams over a SIM card, so it works where there's no WiFi. A WiFi camera needs a WiFi signal where it's mounted.",
      },
      {
        q: "Where do you deliver?",
        a: `We deliver in Port Harcourt, Uyo and Lagos, free on orders over ${FREE}.`,
      },
    ],
    related: ["solar-system-price-nigeria"],
    card: {
      eyebrow: "Price guide",
      title: "Solar CCTV camera prices",
      blurb: "4G and WiFi cameras that run without NEPA.",
      tone: "security",
    },
  },
  {
    slug: "solar-system-price-nigeria",
    title: "Solar System Price in Nigeria — Home & Business Packages | CeedMart",
    description:
      "Complete solar system prices in Nigeria for homes and businesses — panels, inverter and battery packages. Get a free solar estimate for your needs.",
    h1: "Solar system price in Nigeria",
    intro: [
      "A complete solar system — panels, inverter and battery — ends generator noise and fuel costs. These are our ready-made home and business packages with today's prices.",
      "Every home is different. Use the free solar estimate to tell us what you want to power, and we'll size a system for you.",
    ],
    categories: ["solar-packages"],
    tableHeading: "Solar package prices today",
    priceNote: TECH_PRICE_NOTE,
    shopHref: "/solar",
    shopLabel: "Get a free solar estimate",
    whatsappText: "Hello CeedMart, I'd like a quote for a solar system.",
    faqs: (s) => [
      {
        q: "How much does a solar system cost in Nigeria?",
        a: `Our complete packages currently range from ${naira(s.min)} to ${naira(s.max)}, depending on size. See the table above for each package.`,
      },
      {
        q: "What size solar system do I need?",
        a: "It depends on what you want to power and for how long. The free solar estimate asks about your appliances and recommends a size.",
      },
      {
        q: "Do you have systems for businesses?",
        a: "Yes. The Business Essentials packages are sized for shops and offices, and we also supply commercial systems — ask us on WhatsApp.",
      },
    ],
    related: ["solar-cctv-camera-price-nigeria"],
    card: {
      eyebrow: "Price guide",
      title: "Solar system prices",
      blurb: "Home and business packages, plus a free estimate.",
      tone: "solar",
    },
  },
]

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug)
