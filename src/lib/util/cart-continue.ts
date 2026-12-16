// Whether a "Pay now" link (/cart/continue?cart=…) may hand its cart to the
// browser that opened it. The links come from the shopping assistant (app
// and WhatsApp), and a Medusa cart id is the only key to a cart — Medusa
// lets anyone holding it read and change it. So the link is the guard:
//
//   - a paid (completed) cart is never reopened;
//   - this browser's own cart is always fine;
//   - a cart with a street address in it already went through checkout
//     somewhere: handing it to whoever has the link would show them that
//     address, so it is kept where it is;
//   - a cart that belongs to an account is never given to someone signed in
//     to a different account. Signed out is fine: that is the customer
//     tapping Pay now on a phone where they are not signed in;
//   - otherwise it is taken, and a signed-in shopper's cart is moved to
//     their account so the order lands in My orders.

export type ContinueCart = {
  id: string
  completed_at?: string | null
  customer_id?: string | null
  shipping_address?: { address_1?: string | null } | null
}

export type ContinueDecision =
  | { take: false; reason: "paid" | "has-address" | "other-account" }
  | { take: true; transfer: boolean }

export const continueDecision = (
  cart: ContinueCart,
  opts: { currentCartId?: string | null; customerId?: string | null }
): ContinueDecision => {
  if (cart.completed_at) return { take: false, reason: "paid" }
  const transfer = !!opts.customerId && cart.customer_id !== opts.customerId
  if (opts.currentCartId === cart.id) return { take: true, transfer }
  if (cart.shipping_address?.address_1?.trim()) return { take: false, reason: "has-address" }
  if (cart.customer_id && opts.customerId && cart.customer_id !== opts.customerId) {
    return { take: false, reason: "other-account" }
  }
  return { take: true, transfer }
}
