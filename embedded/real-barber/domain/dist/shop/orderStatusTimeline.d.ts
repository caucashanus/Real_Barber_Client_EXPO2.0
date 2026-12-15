import { type ShopOrderFulfillmentStatus, type ShopOrderPaymentState } from "./shopOrderCommerceModel.js";
export type OrderFlowStepId = "ordered" | "payment" | "ready" | "completed" | "cancelled" | "expired";
export type OrderFlowStepState = "done" | "current" | "upcoming" | "terminal";
export type OrderFlowStepUi = {
    id: OrderFlowStepId;
    state: OrderFlowStepState;
    at: string | null;
};
export type ShopOrderStatusHistoryEntry = {
    status: string;
    at: string;
};
/** Vstup pro syntetickou časovou osu (web `buildOrderStatusTimeline`). */
export type ShopOrderTimelineSource = {
    createdAt: string;
    updatedAt?: string | null;
    fulfillmentStatus: ShopOrderFulfillmentStatus;
    paymentState: ShopOrderPaymentState;
    payment: {
        paidAt?: string | null;
    };
    statusHistory: ShopOrderStatusHistoryEntry[];
};
export declare function buildOrderStatusTimeline(order: ShopOrderTimelineSource): OrderFlowStepUi[];
//# sourceMappingURL=orderStatusTimeline.d.ts.map