import type { ShopCart } from "@real-barber/crm-client";
export type CheckoutStepId = "cart" | "shipping" | "details";
export declare const CHECKOUT_STEP_ORDER: CheckoutStepId[];
/** Jen digitální obsah — bez kroku dopravy / výdejny. */
export declare function shopOrderSkipsShippingStep(cart: Pick<ShopCart, "lines"> | null | undefined): boolean;
export declare function getCheckoutSteps(cart: Pick<ShopCart, "lines"> | null | undefined): CheckoutStepId[];
export declare function shopOrderNextStepAfterCart(cart: Pick<ShopCart, "lines"> | null | undefined): CheckoutStepId;
//# sourceMappingURL=checkoutSteps.d.ts.map