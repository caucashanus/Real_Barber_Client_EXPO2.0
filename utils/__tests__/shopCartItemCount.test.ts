import { describe, expect, it } from 'vitest';

import { shopCartItemCount } from '@/utils/shop/shopCartItemCount';

describe('shopCartItemCount', () => {
  it('prefers cart.itemCount from CRM', () => {
    expect(
      shopCartItemCount({
        id: 'c1',
        status: 'active',
        currency: 'CZK',
        subtotalMinor: 0,
        itemCount: 3,
        lines: [{ id: 'l1', productId: 'p1', lineType: 'merchandise', quantity: 1 }],
      })
    ).toBe(3);
  });

  it('sums line quantities when itemCount missing', () => {
    expect(
      shopCartItemCount({
        id: 'c1',
        status: 'active',
        currency: 'CZK',
        subtotalMinor: 0,
        itemCount: undefined as unknown as number,
        lines: [
          { id: 'l1', productId: 'p1', lineType: 'merchandise', quantity: 2 },
          { id: 'l2', productId: 'p2', lineType: 'merchandise', quantity: 1 },
        ],
      })
    ).toBe(3);
  });

  it('returns 0 for empty cart', () => {
    expect(shopCartItemCount(null)).toBe(0);
    expect(
      shopCartItemCount({
        id: 'c1',
        status: 'active',
        currency: 'CZK',
        subtotalMinor: 0,
        itemCount: 0,
        lines: [],
      })
    ).toBe(0);
  });
});