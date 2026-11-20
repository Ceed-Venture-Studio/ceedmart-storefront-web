import { NextRequest, NextResponse } from "next/server"
import { retrieveCart } from "@lib/data/cart"
import { setCartId } from "@lib/data/cookies"

/**
 * GET /[countryCode]/cart/continue?cart=<cart id>
 *
 * Opens a cart built elsewhere — the SmartAI shopping assistant returns this
 * link with every cart — as this browser's cart, then shows the cart page so
 * the shopper can check out. A Medusa cart id is already the key to a guest
 * cart, so the link grants nothing the id did not.
 *
 * An unknown or already-paid cart leaves the shopper's own cart alone and
 * just shows the cart page.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ countryCode: string }> }
) {
  const { countryCode } = await params
  const cartPage = new URL(`/${countryCode}/cart`, req.nextUrl.origin)
  const id = req.nextUrl.searchParams.get("cart") ?? ""

  if (!/^cart_[A-Za-z0-9]{10,40}$/.test(id)) {
    return NextResponse.redirect(cartPage)
  }

  const cart = await retrieveCart(id, "id,completed_at").catch(() => null)
  if (cart && !(cart as { completed_at?: string | null }).completed_at) {
    await setCartId(cart.id)
  }
  return NextResponse.redirect(cartPage)
}
