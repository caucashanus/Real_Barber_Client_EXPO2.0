const FULFILLMENT_STATUSES = new Set([
    "ordered",
    "preparing",
    "ready_for_pickup",
    "fulfilled",
    "cancelled",
    "expired",
]);
const PAYMENT_STATES = new Set([
    "unpaid",
    "paid",
    "failed",
    "expired",
]);
/** Normalizuje CRM `status` (včetně legacy pending_payment / paid). */
export function normalizeShopFulfillmentStatus(rawStatus) {
    const s = rawStatus.trim().toLowerCase();
    if (s === "pending_payment" || s === "paid" || s === "completed") {
        return s === "completed" ? "fulfilled" : "ordered";
    }
    if (FULFILLMENT_STATUSES.has(s))
        return s;
    return "unknown";
}
export function normalizeShopPaymentState(raw, opts) {
    const direct = raw?.trim().toLowerCase() ?? "";
    if (PAYMENT_STATES.has(direct))
        return direct;
    const legacyStatus = opts?.legacyStatus?.trim().toLowerCase() ?? "";
    if (legacyStatus === "pending_payment")
        return "unpaid";
    if (legacyStatus === "paid")
        return "paid";
    if (legacyStatus === "expired")
        return "expired";
    const legacyPay = opts?.legacyPaymentStatus?.trim().toLowerCase() ?? "";
    if (legacyPay === "pending" || legacyPay === "pending_payment" || legacyPay === "unpaid") {
        return "unpaid";
    }
    if (legacyPay === "paid")
        return "paid";
    if (legacyPay === "expired" || legacyPay === "failed") {
        return legacyPay;
    }
    return "unknown";
}
export function shopOrderIsPaymentPaid(paymentState) {
    return paymentState === "paid";
}
export function shopOrderIsTerminal(order) {
    if (order.fulfillmentStatus === "cancelled" || order.fulfillmentStatus === "expired") {
        return true;
    }
    return order.paymentState === "expired" && order.fulfillmentStatus !== "fulfilled";
}
export function shopOrderDisplayStatusKey(input) {
    if (input.fulfillmentStatus === "cancelled")
        return "cancelled";
    if (input.fulfillmentStatus === "expired" || input.paymentState === "expired") {
        return "expired";
    }
    if (input.fulfillmentStatus === "fulfilled")
        return "fulfilled";
    if (input.paymentState === "unpaid")
        return "pending_payment";
    if (input.fulfillmentStatus === "ready_for_pickup")
        return "ready_for_pickup";
    if (input.fulfillmentStatus === "preparing")
        return "preparing";
    if (shopOrderIsPaymentPaid(input.paymentState) &&
        (input.fulfillmentStatus === "ordered" || input.fulfillmentStatus === "unknown")) {
        return "ordered";
    }
    return input.fulfillmentStatus === "unknown" ? "unknown" : input.fulfillmentStatus;
}
export function shopOrderCanPay(order) {
    if (!order.allowedActions.includes("pay"))
        return false;
    if (order.paymentState !== "unpaid")
        return false;
    return order.remainderDueMinor > 0;
}
export function shopOrderCanPayOnline(order) {
    if (!shopOrderCanPay(order))
        return false;
    const method = order.remainderPaymentMethod?.trim().toLowerCase() ??
        order.payment.method?.trim().toLowerCase() ??
        "";
    return method === "card_online" || method === "comgate";
}
export function shopOrderCanShowQrTransfer(order) {
    if (!shopOrderCanPay(order))
        return false;
    const method = order.remainderPaymentMethod?.trim().toLowerCase() ??
        order.payment.method?.trim().toLowerCase() ??
        "";
    if (method === "cash_on_pickup" || method === "card_on_pickup")
        return false;
    return (method === "qr_bank_transfer" ||
        method === "combined" ||
        order.bankTransfer != null);
}
/**
 * Počet dokončených kroků v časové ose (0–4); viz orderStatusTimeline.
 * Platba oddělená od expedice.
 */
export function shopOrderTimelineCompletedCount(order) {
    const { fulfillmentStatus, paymentState } = order;
    if (fulfillmentStatus === "fulfilled")
        return 4;
    if (fulfillmentStatus === "cancelled" || fulfillmentStatus === "expired") {
        return paymentState === "paid" ? 2 : 1;
    }
    if (paymentState === "expired" || paymentState === "failed")
        return 1;
    if (paymentState !== "paid")
        return 1;
    if (fulfillmentStatus === "ready_for_pickup")
        return 2;
    return 2;
}
