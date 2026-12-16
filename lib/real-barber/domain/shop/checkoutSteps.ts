import type { ShopCart } from "../../crm-client/shop/types";
import { cartNeedsShippingFulfillment } from "./cartFulfillment";

export type CheckoutStepId = "cart" | "shipping" | "details";

export const CHECKOUT_STEP_ORDER: CheckoutStepId[] = [
  "cart",
  "shipping",
  "details",
];

/** Jen digitální obsah — bez kroku dopravy / výdejny. */
export function shopOrderSkipsShippingStep(
  cart: Pick<ShopCart, "lines"> | null | undefined,
): boolean {
  return Boolean(cart?.lines.length) && !cartNeedsShippingFulfillment(cart);
}

export function getCheckoutSteps(
  cart: Pick<ShopCart, "lines"> | null | undefined,
): CheckoutStepId[] {
  if (shopOrderSkipsShippingStep(cart)) {
    return ["cart", "details"];
  }
  return CHECKOUT_STEP_ORDER;
}

export function shopOrderNextStepAfterCart(
  cart: Pick<ShopCart, "lines"> | null | undefined,
): CheckoutStepId {
  return shopOrderSkipsShippingStep(cart) ? "details" : "shipping";
}