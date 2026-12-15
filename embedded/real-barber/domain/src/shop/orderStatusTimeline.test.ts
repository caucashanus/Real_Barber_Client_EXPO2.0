import { describe, expect, it } from "vitest";

import { buildOrderStatusTimeline } from "./orderStatusTimeline.js";
import type { ShopOrderTimelineSource } from "./orderStatusTimeline.js";

function minimalOrder(
  overrides: Partial<ShopOrderTimelineSource>,
): ShopOrderTimelineSource {
  return {
    createdAt: "2026-01-01T10:00:00.000Z",
    updatedAt: null,
    fulfillmentStatus: "ordered",
    paymentState: "unpaid",
    payment: { paidAt: null },
    statusHistory: [],
    ...overrides,
  };
}

describe("buildOrderStatusTimeline", () => {
  it("appends terminal cancelled step without changing prior steps", () => {
    const steps = buildOrderStatusTimeline(
      minimalOrder({
        fulfillmentStatus: "cancelled",
        paymentState: "unpaid",
        updatedAt: "2026-01-03T12:00:00.000Z",
        statusHistory: [
          { status: "ordered", at: "2026-01-01T10:00:00.000Z" },
          { status: "cancelled", at: "2026-01-03T11:00:00.000Z" },
        ],
      }),
    );

    expect(steps.map((s) => ({ id: s.id, state: s.state }))).toEqual([
      { id: "ordered", state: "done" },
      { id: "payment", state: "current" },
      { id: "cancelled", state: "terminal" },
    ]);
    expect(steps[2]?.at).toBe("2026-01-03T11:00:00.000Z");
  });

  it("appends terminal expired step when payment expired", () => {
    const steps = buildOrderStatusTimeline(
      minimalOrder({
        fulfillmentStatus: "ordered",
        paymentState: "expired",
        updatedAt: "2026-01-02T08:00:00.000Z",
      }),
    );

    expect(steps.at(-1)).toMatchObject({
      id: "expired",
      state: "terminal",
      at: "2026-01-02T08:00:00.000Z",
    });
  });

  it("does not append terminal step for fulfilled orders", () => {
    const steps = buildOrderStatusTimeline(
      minimalOrder({
        fulfillmentStatus: "fulfilled",
        paymentState: "paid",
      }),
    );

    expect(steps.some((s) => s.state === "terminal")).toBe(false);
    expect(steps.every((s) => s.state === "done")).toBe(true);
  });
});