import { describe, expect, it } from 'vitest';

import type { ShopOrderDetailUi } from '@/utils/shop/shopOrderDetailUi';
import {
  shopOrderPaymentMethodForDisplay,
  shopOrderPaymentMethodFromBreakdown,
} from '@/utils/shop/shopOrderPaymentMethodForDisplay';

function baseOrder(
  partial: Partial<ShopOrderDetailUi> & Pick<ShopOrderDetailUi, 'paymentState'>
): ShopOrderDetailUi {
  return {
    id: 'x',
    source: 'online',
    orderNumber: 1,
    status: 'fulfilled',
    fulfillmentStatus: 'fulfilled',
    paymentState: partial.paymentState,
    paymentMethod: null,
    remainderDueMinor: 0,
    remainderPaymentMethod: null,
    createdAt: '',
    updatedAt: null,
    currency: 'CZK',
    totalAmountMinor: 50000,
    shippingAmountMinor: 0,
    fulfillmentMode: 'digital_only',
    pickupPin: null,
    lines: [],
    payment: {
      status: 'paid',
      method: 'manual',
      paidAt: null,
      deadlineAt: null,
      breakdown: null,
    },
    billing: null,
    bankTransfer: null,
    paymentInstructions: null,
    fulfillmentDetail: null,
    statusHistory: [],
    allowedActions: [],
    ...partial,
  };
}

describe('shopOrderPaymentMethodFromBreakdown', () => {
  it('returns cash when only cashMinor', () => {
    expect(shopOrderPaymentMethodFromBreakdown({ cashMinor: 50000, cardMinor: 0 })).toBe('cash');
  });
});

describe('shopOrderPaymentMethodForDisplay', () => {
  it('prefers root paymentMethod when paid', () => {
    const order = baseOrder({
      paymentState: 'paid',
      paymentMethod: 'cash',
      payment: {
        status: 'paid',
        method: 'manual',
        paidAt: null,
        deadlineAt: null,
        breakdown: { cashMinor: 50000 },
      },
    });
    expect(shopOrderPaymentMethodForDisplay(order)).toBe('cash');
  });

  it('ignores manual on paid when paymentMethod and breakdown missing', () => {
    const order = baseOrder({
      paymentState: 'paid',
      payment: {
        status: 'paid',
        method: 'manual',
        paidAt: null,
        deadlineAt: null,
        breakdown: null,
      },
    });
    expect(shopOrderPaymentMethodForDisplay(order)).toBeNull();
  });

  it('keeps unpaid remainder / legacy method', () => {
    const order = baseOrder({
      paymentState: 'unpaid',
      remainderPaymentMethod: 'qr_bank_transfer',
      payment: {
        status: 'unpaid',
        method: 'manual',
        paidAt: null,
        deadlineAt: null,
      },
    });
    expect(shopOrderPaymentMethodForDisplay(order)).toBe('qr_bank_transfer');
  });
});