import {
  shopOrderIsPaymentPaid,
  shopOrderTimelineCompletedCount,
  type ShopOrderFulfillmentStatus,
  type ShopOrderPaymentState,
} from "./shopOrderCommerceModel.js";

export type OrderFlowStepId =
  | "ordered"
  | "payment"
  | "ready"
  | "completed"
  | "cancelled"
  | "expired";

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
  payment: { paidAt?: string | null };
  statusHistory: ShopOrderStatusHistoryEntry[];
};

const FLOW_STEP_IDS: OrderFlowStepId[] = [
  "ordered",
  "payment",
  "ready",
  "completed",
];

function timestampFromHistory(
  order: ShopOrderTimelineSource,
): Partial<Record<OrderFlowStepId, string>> {
  const out: Partial<Record<OrderFlowStepId, string>> = {
    ordered: order.createdAt,
  };

  for (const entry of order.statusHistory) {
    const raw = entry.status.trim().toLowerCase();
    const at = entry.at?.trim();
    if (!at) continue;
    if (
      raw === "pending_payment" ||
      raw === "unpaid" ||
      raw === "paid" ||
      raw === "payment_paid"
    ) {
      if (raw === "paid" || raw === "payment_paid") out.payment = at;
      else if (!out.payment) out.payment = at;
    }
    if (raw === "fulfilled" || raw === "completed") out.completed = at;
    if (raw === "ready_for_pickup" || raw === "preparing") out.ready = at;
  }

  if (order.payment.paidAt) out.payment = order.payment.paidAt;
  if (shopOrderIsPaymentPaid(order.paymentState) && !out.payment) {
    out.payment = order.payment.paidAt ?? order.updatedAt ?? undefined;
  }

  if (order.fulfillmentStatus === "ready_for_pickup" && !out.ready) {
    out.ready = order.updatedAt ?? out.payment ?? undefined;
  }

  if (order.fulfillmentStatus === "fulfilled" && !out.completed) {
    const last = order.statusHistory[order.statusHistory.length - 1];
    if (last?.at) out.completed = last.at;
  }

  return out;
}

function historyAtForStatuses(
  order: ShopOrderTimelineSource,
  statuses: string[],
): string | null {
  const wanted = new Set(statuses.map((s) => s.trim().toLowerCase()));
  for (let i = order.statusHistory.length - 1; i >= 0; i -= 1) {
    const entry = order.statusHistory[i];
    const raw = entry.status.trim().toLowerCase();
    if (!wanted.has(raw)) continue;
    const at = entry.at?.trim();
    if (at) return at;
  }
  return null;
}

function resolveTimelineTerminal(
  order: ShopOrderTimelineSource,
): { id: "cancelled" | "expired"; at: string | null } | null {
  if (order.fulfillmentStatus === "cancelled") {
    return {
      id: "cancelled",
      at:
        historyAtForStatuses(order, ["cancelled"]) ??
        order.updatedAt ??
        null,
    };
  }
  if (
    order.fulfillmentStatus === "expired" ||
    order.paymentState === "expired"
  ) {
    return {
      id: "expired",
      at:
        historyAtForStatuses(order, ["expired", "payment_expired"]) ??
        order.updatedAt ??
        null,
    };
  }
  return null;
}

export function buildOrderStatusTimeline(
  order: ShopOrderTimelineSource,
): OrderFlowStepUi[] {
  const doneCount = shopOrderTimelineCompletedCount(order);
  const atByStep = timestampFromHistory(order);

  const steps: OrderFlowStepUi[] = FLOW_STEP_IDS.map((id, index) => {
    let state: OrderFlowStepState = "upcoming";
    if (doneCount >= 4) state = "done";
    else if (index < doneCount) state = "done";
    else if (index === doneCount) state = "current";

    const at =
      state === "upcoming"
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