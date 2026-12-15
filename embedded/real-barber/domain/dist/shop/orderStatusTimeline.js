import { shopOrderIsPaymentPaid, shopOrderTimelineCompletedCount, } from "./shopOrderCommerceModel.js";
const FLOW_STEP_IDS = [
    "ordered",
    "payment",
    "ready",
    "completed",
];
function timestampFromHistory(order) {
    const out = {
        ordered: order.createdAt,
    };
    for (const entry of order.statusHistory) {
        const raw = entry.status.trim().toLowerCase();
        const at = entry.at?.trim();
        if (!at)
            continue;
        if (raw === "pending_payment" ||
            raw === "unpaid" ||
            raw === "paid" ||
            raw === "payment_paid") {
            if (raw === "paid" || raw === "payment_paid")
                out.payment = at;
            else if (!out.payment)
                out.payment = at;
        }
        if (raw === "fulfilled" || raw === "completed")
            out.completed = at;
        if (raw === "ready_for_pickup" || raw === "preparing")
            out.ready = at;
    }
    if (order.payment.paidAt)
        out.payment = order.payment.paidAt;
    if (shopOrderIsPaymentPaid(order.paymentState) && !out.payment) {
        out.payment = order.payment.paidAt ?? order.updatedAt ?? undefined;
    }
    if (order.fulfillmentStatus === "ready_for_pickup" && !out.ready) {
        out.ready = order.updatedAt ?? out.payment ?? undefined;
    }
    if (order.fulfillmentStatus === "fulfilled" && !out.completed) {
        const last = order.statusHistory[order.statusHistory.length - 1];
        if (last?.at)
            out.completed = last.at;
    }
    return out;
}
function historyAtForStatuses(order, statuses) {
    const wanted = new Set(statuses.map((s) => s.trim().toLowerCase()));
    for (let i = order.statusHistory.length - 1; i >= 0; i -= 1) {
        const entry = order.statusHistory[i];
        const raw = entry.status.trim().toLowerCase();
        if (!wanted.has(raw))
            continue;
        const at = entry.at?.trim();
        if (at)
            return at;
    }
    return null;
}
function resolveTimelineTerminal(order) {
    if (order.fulfillmentStatus === "cancelled") {
        return {
            id: "cancelled",
            at: historyAtForStatuses(order, ["cancelled"]) ??
                order.updatedAt ??
                null,
        };
    }
    if (order.fulfillmentStatus === "expired" ||
        order.paymentState === "expired") {
        return {
            id: "expired",
            at: historyAtForStatuses(order, ["expired", "payment_expired"]) ??
                order.updatedAt ??
                null,
        };
    }
    return null;
}
export function buildOrderStatusTimeline(order) {
    const doneCount = shopOrderTimelineCompletedCount(order);
    const atByStep = timestampFromHistory(order);
    const steps = FLOW_STEP_IDS.map((id, index) => {
        let state = "upcoming";
        if (doneCount >= 4)
            state = "done";
        else if (index < doneCount)
            state = "done";
        else if (index === doneCount)
            state = "current";
        const at = state === "upcoming"
            ? null
            : atByStep[id] ?? (id === "ordered" ? order.createdAt : null);
        return { id, state, at };
    }).filter((step) => step.state !== "upcoming");
    const terminal = resolveTimelineTerminal(order);
    if (terminal) {
        steps.push({
            id: terminal.id,
            state: "terminal",
            at: terminal.at,
        });
    }
    return steps;
}
