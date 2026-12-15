import type { ShopCart, ShopCheckoutPreview } from "@real-barber/crm-client";
/** Doručení / výdej jako u merchu — včetně fyzického voucheru. */
export declare function cartNeedsShippingFulfillment(cart: Pick<ShopCart, "lines"> | null | undefined): boolean;
export declare function checkoutPreviewNeedsShippingFulfillment(preview: ShopCheckoutPreview | null | undefined): boolean;
//# sourceMappingURL=cartFulfillment.d.ts.map