import { NextRequest, NextResponse } from "next/server"
import { revalidateTag } from "next/cache"
import { sdk } from "@lib/config"
import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { getAuthHeaders, getCacheTag, getCartId, setCartId } from "@lib/data/cookies"
import { continueDecision, type ContinueCart } from "@lib/util/cart-continue"

/**
 * GET /[countryCode]/cart/continue?cart=<cart id>
 *
 * Opens a cart built elsewhere — the SmartAI shopping assistant returns this
 * link with every cart — as this browser's cart, then shows the cart page so
 * the shopper can check out.
 *
 * Who may take the cart is decided by continueDecision (lib/util/cart-continue):
 * never a paid cart, never one that already has a street address in it
 * unless it is this browser's, never one belonging to a different signed-in
 * account. A cart taken by a signed-in shopper is moved to their account, so
 * the order shows in My orders. Anything refused — or unknown — leaves the
 * shopper's own cart alone and just shows the cart page.
 *
 * The redirect is relative on purpose. Behind Cloud Run, req.nextUrl.origin
 * is the address the server binds to (https://0.0.0.0:8000), not the one the
 * shopper typed, so an absolute redirect built from it sent every "Pay now"
 * link from WhatsApp and the app to a dead address. A relative Location keeps
 * the browser on whichever host it came in on.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ countryCode: string }> }
) {
  const { countryCode } = await params
  const toCart = () =>
    new NextResponse(null, { status: 307, headers: { Location: `/${countryCode}/cart` } })
  const id = req.nextUrl.searchParams.get("cart") ?? ""

  if (!/^cart_[A-Za-z0-9]{10,40}$/.test(id)) {
    return toCart()
  }

  const [cart, customer, currentCartId] = await Promise.all([
    retrieveCart(id, "id,completed_at,customer_id,shipping_address.address_1").catch(() => null),
    retrieveCustomer().catch(() => null),
    getCartId(),
  ])
  if (!cart) return toCart()

  const decision = continueDecision(cart as ContinueCart, {
    currentCartId,
    customerId: customer?.id ?? null,
  })
  if (!decision.take) {
    console.warn(`[cart/continue] kept ${cart.id} where it was: ${decision.reason}`)
    return toCart()
  }

  await setCartId(cart.id)
  if (decision.transfer) {
    // Same call as signing in with a cart: Medusa sets the customer and their
    // email on it. A failure only means a guest checkout, so it is not fatal.
    try {
      await sdk.store.cart.transferCart(cart.id, {}, await getAuthHeaders())
      revalidateTag(await getCacheTag("carts"))
    } catch (err: any) {
      console.warn(`[cart/continue] could not move ${cart.id} to the signed-in account: ${err?.message ?? err}`)
    }
  }
  return toCart()
}
