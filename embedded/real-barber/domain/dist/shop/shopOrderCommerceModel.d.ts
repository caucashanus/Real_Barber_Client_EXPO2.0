/** Expedice — pole `status` v CRM (legacy `paid` → `ordered`). */
export type ShopOrderFulfillmentStatus = "ordered" | "preparing" | "ready_for_pickup" | "fulfilled" | "cancelled" | "expired" | "unknown";
/** Platba — pole `paymentState` v CRM. */
export type ShopOrderPaymentState = "unpaid" | "paid" | "failed" | "expired" | "unknown";
/** Minimal order shape for payment / situation rules (shared web + mobile). */
export type ShopOrderDetailForRules = {
    fulfillmentStatus: ShopOrderFulfillmentStatus;
    paymentState: ShopOrderPaymentState;
    remainderDueMinor: number;
    remainderPaymentMethod?: string | null;
    allowedActions: string[];
    payment: {
        method?: string | null;
    };
    bankTransfer?: unknown | null;
};
/** Normalizuje CRM `status` (včetně legacy pending_payment / paid). */
export declare function normalizeShopFulfillmentStatus(rawStatus: string): ShopOrderFulfillmentStatus;
export declare function normalizeShopPaymentState(raw: string | null | undefined, opts?: {
    legacyStatus?: string;
    legacyPaymentStatus?: string;
}): ShopOrderPaymentState;
export declare function shopOrderIsPaymentPaid(paymentState: ShopOrderPaymentState): boolean;
export declare function shopOrderIsTerminal(order: Pick<ShopOrderDetailForRules, "fulfillmentStatus" | "paymentState">): boolean;
/** Zobrazení v seznamu / badge — primárně platba, pak expedice. */
export type ShopOrderDisplayStatusKey = "pending_payment" | "ordered" | "preparing" | "ready_for_pickup" | "fulfilled" | "cancelled" | "expired" | "unknown";
export declare function shopOrderDisplayStatusKey(input: Pick<ShopOrderDetailForRules, "fulfillmentStatus" | "paymentState">): ShopOrderDisplayStatusKey;
export declare function shopOrderCanPay(order: ShopOrderDetailForRules): boolean;
export declare function shopOrderCanPayOnline(order: ShopOrderDetailForRules): boolean;
export declare function shopOrderCanShowQrTransfer(order: ShopOrderDetailForRules): boolean;
/**
 * Počet dokončených kroků v časové ose (0–4); viz orderStatusTimeline.
 * Platba oddělená od expedice.
 */
export declare function shopOrderTimelineCompletedCount(order: Pick<ShopOrderDetailForRules, "fulfillmentStatus" | "paymentState">): number;
//# sourceMappingURL=shopOrderCommerceModel.d.ts.map