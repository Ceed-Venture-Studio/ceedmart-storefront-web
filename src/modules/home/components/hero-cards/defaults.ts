import {
  FREE_DELIVERY_THRESHOLD_NGN,
  SUPPORT_WHATSAPP_URL,
} from "@lib/data/delivery-locations"
import type { HeroCard } from "../../../../types/banner"

/**
 * The cards the home page showed before they were editable. Used only when
 * the backend cannot be reached; the backend holds the same defaults
 * (lib/banner/hero-cards) and serves them until someone saves a list.
 */
export const DEFAULT_HERO_CARDS: HeroCard[] = [
  {
    icon: "delivery",
    title: `Free delivery over ₦${FREE_DELIVERY_THRESHOLD_NGN.toLocaleString("en-NG")}`,
    body: "No delivery charge on qualifying orders.",
    link_url: null,
    accent_color: null,
  },
  {
    icon: "support",
    title: "24/7 support",
    body: "Reach a real person any time, day or night.",
    link_url: null,
    accent_color: null,
  },
  {
    icon: "plane",
    title: "Pre-order from the US",
    body: "Flown in for you, with duty already in the price.",
    link_url: null,
    accent_color: null,
  },
  {
    icon: "whatsapp",
    title: "Chat with support",
    body: "Message us on WhatsApp",
    link_url: SUPPORT_WHATSAPP_URL,
    accent_color: "#25D366",
  },
]
