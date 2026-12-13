import { TrackPurchase } from "@lib/analytics/components"
import { linesToGaItems } from "@lib/analytics/order-items"
import { retrieveOrder } from "@lib/data/orders"
import OrderCompletedTemplate from "@modules/order/templates/order-completed-template"
import { Metadata } from "next"
import { notFound } from "next/navigation"

type Props = {
  params: Promise<{ id: string }>
}
export const metadata: Metadata = {
  title: "Order Confirmed",
  description: "You purchase was successful",
}

export default async function OrderConfirmedPage(props: Props) {
  const params = await props.params
  const order = await retrieveOrder(params.id).catch(() => null)

  if (!order) {
    return notFound()
  }

  // The sale, for GA4 and Google Ads. Fired once per order in the browser
  // (lib/analytics/events trackPurchase), with the buyer's email/phone for
  // enhanced conversions — gtag hashes them before anything leaves the page.
  return (
    <>
      <OrderCompletedTemplate order={order} />
      <TrackPurchase
        transactionId={order.display_id ? String(order.display_id) : order.id}
        value={order.total ?? 0}
        shipping={order.shipping_total ?? undefined}
        tax={order.tax_total ?? undefined}
        items={linesToGaItems(order.items as any)}
        email={order.email ?? null}
        phone={order.shipping_address?.phone ?? order.billing_address?.phone ?? null}
      />
    </>
  )
}
