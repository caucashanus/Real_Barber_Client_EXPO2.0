import type { ClientOrderListItem } from '@real-barber/crm-client';

import { sortClientOrdersForMyOrdersList } from '@/utils/shop/clientOrderListRules';

function item(
  id: string,
  status: string,
  paymentState: string | null = 'paid'
): ClientOrderListItem {
  return {
    source: 'online',
    id,
    status,
    paymentState,
    orderKind: 'product',
    createdAt: '2026-01-01T00:00:00Z',
    totalAmountMinor: 1000,
    currency: 'CZK',
    itemCount: 1,
    summary: { label: id, imageUrl: null },
    payment: { status: paymentState ?? 'unknown', method: null, paidAt: null },
    allowedActions: [],
  };
}

describe('sortClientOrdersForMyOrdersList', () => {
  it('puts ready_for_pickup first, then unpaid, preserves API order in buckets', () => {
    const input = [
      item('fulfilled', 'fulfilled'),
      item('ready', 'ready_for_pickup'),
      item('unpaid', 'ordered', 'unpaid'),
      item('preparing', 'preparing'),
      item('ready-2', 'ready_for_pickup'),
    ];
    const sorted = sortClientOrdersForMyOrdersList(input).map((o) => o.id);
    expect(sorted).toEqual(['ready', 'ready-2', 'unpaid', 'fulfilled', 'preparing']);
  });

  it('ready unpaid stays in priority 0 (pickup before pay)', () => {
    const input = [
      item('unpaid-only', 'ordered', 'unpaid'),
      item('ready-unpaid', 'ready_for_pickup', 'unpaid'),
    ];
    const sorted = sortClientOrdersForMyOrdersList(input).map((o) => o.id);
    expect(sorted).toEqual(['ready-unpaid', 'unpaid-only']);
  });
});