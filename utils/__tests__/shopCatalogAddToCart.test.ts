import { describe, expect, it } from 'vitest';

import {
  decideShopCatalogAdd,
  isProductInShopCart,
  readShopListItemHasVariants,
} from '@/utils/shopCatalogAddToCart';

describe('readShopListItemHasVariants', () => {
  it('reads hasVariants flag', () => {
    expect(readShopListItemHasVariants({ hasVariants: true })).toBe(true);
    expect(readShopListItemHasVariants({ hasVariants: false })).toBe(false);
  });
});

describe('isProductInShopCart', () => {
  it('matches productId on lines', () => {
    expect(
      isProductInShopCart(
        {
          id: 'c1',
          status: 'open',
          currency: 'CZK',
          subtotalMinor: 100,
          itemCount: 1,
          lines: [{ id: 'l1', productId: 'p1', lineType: 'merchandise', quantity: 1 }],
        },
        'p1'
      )
    ).toBe(true);
    expect(
      isProductInShopCart(
        {
          id: 'c1',
          status: 'open',
          currency: 'CZK',
          subtotalMinor: 100,
          itemCount: 1,
          lines: [{ id: 'l1', productId: 'p2', lineType: 'merchandise', quantity: 1 }],
        },
        'p1'
      )
    ).toBe(false);
  });
});

describe('decideShopCatalogAdd', () => {
  it('navigates when hasVariants on detail', () => {
    expect(
      decideShopCatalogAdd('p1', { id: 'p1', name: 'X', hasVariants: true })
    ).toEqual({ type: 'navigate_pdp', productId: 'p1' });
  });

  it('opens gift studio for darkovy-poukaz slug', () => {
    expect(
      decideShopCatalogAdd('p1', {
        id: 'p1',
        name: 'Poukaz',
        slug: 'darkovy-poukaz',
        kind: 'voucher',
        fulfillmentMode: 'digital_only',
      })
    ).toEqual({ type: 'open_gift_studio' });
  });

  it('opens gift studio for CRM voucher metadata (fulfillmentOptions)', () => {
    expect(
      decideShopCatalogAdd('p1', {
        id: 'p1',
        name: 'Dárkový poukaz',
        fulfillmentOptions: ['digital', 'physical'],
        voucherExtras: { pricingMode: 'open_amount' },
      })
    ).toEqual({ type: 'open_gift_studio' });
  });

  it('adds merchandise line by default', () => {
    expect(decideShopCatalogAdd('p1', { id: 'p1', name: 'Šampon' })).toEqual({
      type: 'add_line',
      body: { productId: 'p1', quantity: 1, lineType: 'merchandise' },
    });
  });
});