import type { ShopOrderDetailForRules } from "./shopOrderCommerceModel.js";
export type ShopOrderSituationId = "pay" | "work" | "ready" | "done" | "cancelled" | "expired";
/** Platba přes web (QR / karta / doplatek) — ne platba při vyzvednutí. */
export declare function shopOrderNeedsOnlinePayment(order: ShopOrderDetailForRules): boolean;
export declare function resolveShopOrderSituation(order: ShopOrderDetailForRules): ShopOrderSituationId;
//# sourceMappingURL=shopOrderSituation.d.ts.map