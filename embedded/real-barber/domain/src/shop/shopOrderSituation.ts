import type { ShopOrderDetailForRules } from "./shopOrderCommerceModel.js";

export type ShopOrderSituationId =
  | "pay"
  | "work"
  | "ready"
  | "done"
  | "cancelled"
  | "expired";

/** Platba přes web (QR / karta / doplatek) — ne platba při vyzvednutí. */
export function shopOrderNeedsOnlinePayment(order: ShopOrderDetailForRules): boolean {
  if (order.fulfillmentStatus === "cancelled" || order.fulfillmentStatus === "expired") {
    return false;
  }
  if (order.paymentState === "expired") return false;
  if (order.paymentState !== "unpaid" || order.remainderDueMinor <= 0) return false;

  const method =
    order.remainderPaymentMethod?.trim().toLowerCase() ??
    order.payment.method?.trim().toLowerCase() ??
    "";
  if (method === "cash_on_pickup" || method === "card_on_pickup") return false;
  return true;
}

export function resolveShopOrderSituation(
  order: ShopOrderDetailForRules,
): ShopOrderSituationId {
  if (order.fulfillmentStatus === "cancelled") return "cancelled";
  if (order.fulfillmentStatus === "expired" || order.paymentState === "expired") {
    return "expired";
  }
  if (order.fulfillmentStatus === "fulfilled") return "done";
  if (order.fulfillmentStatus === "ready_for_pickup") return "ready";
  if (shopOrderNeedsOnlinePayment(order)) return "pay";
  return "work";
}