import { DEFAULT_COUNTRY } from "@lib/analytics/config"

// Search-result copy for category and collection pages.
//
// Medusa holds no descriptions for categories or collections, and the old
// fallback ("Whole Foods collection") is what Google showed under every
// listing. Descriptions here only claim what the shop actually offers:
// free delivery over ₦30,000 in Port Harcourt, Uyo and Lagos (footer),
// same-day in Port Harcourt (lib/data/delivery-locations). Keep them under
// ~155 characters so Google doesn't cut them off.

const BRAND = "CeedMart"
const DELIVERY = "Free delivery over ₦30,000 in Port Harcourt, Uyo & Lagos."

/**
 * A site-relative canonical path. The root layout sets metadataBase, so
 * Next resolves this to https://ceedmart.com/ng/… — a path without the
 * leading slash and country code would resolve to a page that doesn't
 * exist (category pages used to point at https://ceedmart.com/grains-staples).
 */
export const canonical = (path = "", countryCode = DEFAULT_COUNTRY) =>
  `/${countryCode}${path ? (path.startsWith("/") ? path : `/${path}`) : ""}`

/** "Grains & Staples | CeedMart" — the brand exactly once. */
export const pageTitle = (name: string) => `${tidy(name)} | ${BRAND}`

const tidy = (s: string) => s.replace(/\s+/g, " ").trim()

// Keyed by handle, shared by categories and collections (several share a
// handle, e.g. whole-foods, groceries, power-solutions).
const DESCRIPTIONS: Record<string, string> = {
  // Whole foods
  "whole-foods": `Buy foodstuff in bulk: rice, beans, garri, palm oil, proteins and fresh produce at wholesale prices. ${DELIVERY}`,
  "grains-staples": `Bags of rice, beans, garri, semovita and other staples at bulk prices — the more you buy, the less per unit. ${DELIVERY}`,
  "proteins-seafood": `Frozen chicken, fish and seafood in bulk for homes, restaurants and caterers. ${DELIVERY}`,
  "oils-condiments": `Palm oil, vegetable oil and condiments by the gallon or carton at wholesale prices. ${DELIVERY}`,
  "fresh-produce": `Fresh tomatoes, peppers, onions, yams and vegetables, delivered same-day in Port Harcourt. Bulk prices for homes and kitchens.`,
  "soups-spices": `Soup ingredients and spices — egusi, ogbono, crayfish and more — in bulk at wholesale prices. ${DELIVERY}`,
  "combos-platters": `Ready-made foodstuff combos and platters at bundle prices for families, events and offices. ${DELIVERY}`,
  // Groceries
  groceries: `Shop groceries by the carton: beverages, cereals, snacks, toiletries and cleaning supplies. ${DELIVERY}`,
  "beverages-and-juices": `Malt, soft drinks and beverages by the carton at wholesale prices. ${DELIVERY}`,
  "cereals-and-milk": `Cereals, milk, tea and beverages in bulk for homes and offices at wholesale prices. ${DELIVERY}`,
  "biscuits-and-snacks": `Biscuits, crackers and snacks by the carton at wholesale prices. ${DELIVERY}`,
  "chocalates-and-candies": `Chocolates, sweets and candies by the pack or carton at wholesale prices. ${DELIVERY}`,
  "cleaning-and-detergents": `Detergents, soaps and cleaning supplies in bulk for homes, offices and businesses. ${DELIVERY}`,
  toiletries: `Toiletries and personal care in bulk — tissue, soap, toothpaste and more at wholesale prices. ${DELIVERY}`,
  "cans-paste": `Tomato paste, canned fish and canned foods by the carton at wholesale prices. ${DELIVERY}`,
  // Solar & power
  "solar-energy": `Solar panels, inverters, batteries and complete solar systems for homes and businesses in Nigeria. Get a free solar estimate.`,
  "solar-power-packages": `Complete solar power packages — panels, inverter and batteries sized for your home or office. Get a free solar estimate.`,
  "solar-packages": `Complete solar packages for homes, shops and offices, sized to what you need to power. Get a free solar estimate from CeedMart.`,
  "solar-panels": `Solar panels for homes and businesses at competitive prices. Free solar sizing estimate on CeedMart.`,
  "solar-batteries": `Solar batteries for inverters and solar systems. Free solar sizing estimate on CeedMart.`,
  "all-in-one-inverter-battery": `All-in-one inverter and battery units — quiet backup power without a generator. Free solar sizing estimate.`,
  "power-stations": `Portable power stations for homes, travel and small offices — charge from solar or the grid.`,
  "power-solutions": `Inverters, batteries, power stations and backup power for homes and businesses across Nigeria.`,
  "commercial-energy": `Commercial solar and energy systems for offices, schools, hotels and factories. Request a free solar estimate.`,
  "solar-fan": `Rechargeable solar fans that run through power cuts, at bulk and retail prices. ${DELIVERY}`,
  // Security
  "cctv-security": `CCTV cameras, solar 4G cameras, NVR kits and access control for homes, estates and businesses in Nigeria.`,
  "cctv-cameras": `Solar 4G, WiFi and wired CCTV cameras for homes, shops and estates. Bulk pricing for installers.`,
  "attendance-and-identification": `Attendance machines, access control and ID systems for offices, schools and factories.`,
  // Tech
  "gadgets-and-accessories": `Tablets, power banks, cables and accessories at wholesale and retail prices. ${DELIVERY}`,
  "laptops-and-computers": `Business laptops, desktops and monitors for offices and students in Nigeria.`,
  laptop: `Business and student laptops at competitive prices, with bulk pricing for offices and schools.`,
  ultrabook: `Thin, light ultrabooks for professionals, with bulk pricing for teams.`,
  chromebook: `Affordable Chromebooks for students, schools and offices, with bulk pricing.`,
  "all-in-one": `All-in-one desktop computers for offices, receptions and homes.`,
  "pc-towers": `Desktop PC towers for offices and businesses, with bulk pricing.`,
  "thin-client": `Thin client computers for offices, labs and call centres, with bulk pricing.`,
  monitor: `Computer monitors for offices and homes, with bulk pricing.`,
  "kids-tablet": `Kids' tablets for learning and play — a great gift, with bulk pricing for schools.`,
  powerbanks: `High-capacity power banks for phones and laptops, at wholesale and retail prices.`,
  // Furniture
  "patio-furniture": `Patio, garden and outdoor furniture for homes, hotels and lounges in Nigeria.`,
  "home-furniture": `Home furniture for living rooms, bedrooms and patios, delivered across Port Harcourt, Uyo and Lagos.`,
  "boho-furniture": `Bohemian cane furniture — chairs, tables and accents for homes and lounges.`,
  "indoor-outdoor-furniture": `Indoor and outdoor furniture built for Nigerian homes, hotels and lounges.`,
  "patio-furniture-accessories": `Patio furniture sets and accessories for gardens, poolsides and terraces.`,
}

/** A real description for a category or collection, never "X collection". */
export function listingDescription(
  handle: string,
  name: string,
  fromCatalog?: string | null
): string {
  const own = fromCatalog?.trim()
  if (own && own.length >= 50) return own
  return (
    DESCRIPTIONS[handle] ??
    DESCRIPTIONS[handle.toLowerCase()] ??
    `Buy ${tidy(name)} at wholesale prices on ${BRAND} — the more you buy, the less per unit. ${DELIVERY}`
  )
}
