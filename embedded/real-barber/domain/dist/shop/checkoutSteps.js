import { cartNeedsShippingFulfillment } from "./cartFulfillment.js";
export const CHECKOUT_STEP_ORDER = [
    "cart",
    "shipping",
    "details",
];
/** Jen digitální obsah — bez kroku dopravy / výdejny. */
export function shopOrderSkipsShippingStep(cart) {
    return Boolean(cart?.lines.length) && !cartNeedsShippingFulfillment(cart);
}
export function getCheckoutSteps(cart) {
    if (shopOrderSkipsShippingStep(cart)) {
        return ["cart", "details"];
    }
    return CHECKOUT_STEP_ORDER;
}
export function shopOrderNextStepAfterCart(cart) {
    return shopOrderSkipsShippingStep(cart) ? "details" : "shipping";
}
