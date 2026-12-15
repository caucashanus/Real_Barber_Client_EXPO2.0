import { describe, expect, it } from "vitest";
import {
  normalizeShopFulfillmentStatus,
  normalizeShopPaymentState,
  shopOrderCanPay,
  shopOrderDisplayStatusKey,
  shopOrderTimelineCompletedCount,
} from "./shopOrderCommerceModel.js";
import type { ShopOrderDetailForRules } from "./shopOrderCommerceModel.js";

function minimalOrder(
  overrides: Partial<ShopOrderDetailForRules>,
): ShopOrderDetailForRules {
  return {
    fulfillmentStatus: "ordered",
    paymentState: "unpaid",
    remainderDueMinor: 1000,
    remainderPaymentMethod: "qr_bank_transfer",
    bankTransfer: null,
    allowedActions: ["pay", "cancel"],
    payment: { method: "qr_bank_transfer" },
    ...overrides,
  };
}

describe("shopOrderCommerceModel", () => {
  it("normalizes legacy pending_payment to ordered + unpaid", () => {
    expect(normalizeShopFulfillmentStatus("pending_payment")).toBe("ordered");
    expect(
      normalizeShopPaymentState(null, { legacyStatus: "pending_payment" }),
    ).toBe("unpaid");
  });

  it("display status prefers unpaid over ordered", () => {
    expect(
      shopOrderDisplayStatusKey({
        fulfillmentStatus: "ordered",
        paymentState: "unpaid",
      }),
    ).toBe("pending_payment");
  });

  it("timeline at unpaid waits on payment", () => {
    expect(
      shopOrderTimelineCompletedCount(
        minimalOrder({ paymentState: "unpaid", fulfillmentStatus: "ordered" }),
      ),
    ).toBe(1);
  });

  it("can pay when unpaid with remainder and allowedActions", () => {
    expect(shopOrderCanPay(minimalOrder({}))).toBe(true);
    expect(
      shopOrderCanPay(minimalOrder({ remainderDueMinor: 0 })),
    ).toBe(false);
  });
});