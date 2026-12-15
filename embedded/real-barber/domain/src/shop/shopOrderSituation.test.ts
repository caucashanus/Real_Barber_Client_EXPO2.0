import { describe, expect, it } from "vitest";
import type { ShopOrderDetailForRules } from "./shopOrderCommerceModel.js";
import {
  resolveShopOrderSituation,
  shopOrderNeedsOnlinePayment,
} from "./shopOrderSituation.js";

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

describe("shopOrderSituation", () => {
  it("resolves pay when unpaid with online method", () => {
    expect(resolveShopOrderSituation(minimalOrder({}))).toBe("pay");
    expect(shopOrderNeedsOnlinePayment(minimalOrder({}))).toBe(true);
  });

  it("resolves work for cash on pickup", () => {
    const order = minimalOrder({
      remainderPaymentMethod: "cash_on_pickup",
      payment: { method: "cash_on_pickup" },
    });
    expect(shopOrderNeedsOnlinePayment(order)).toBe(false);
    expect(resolveShopOrderSituation(order)).toBe("work");
  });

  it("resolves ready for pickup", () => {
    expect(
      resolveShopOrderSituation(
        minimalOrder({
          paymentState: "paid",
          fulfillmentStatus: "ready_for_pickup",
        }),
      ),
    ).toBe("ready");
  });
});