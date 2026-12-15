import { describe, expect, it } from 'vitest';

import { formatShopListPriceLabel } from '@/utils/shop/formatShopListPrice';

describe('formatShopListPriceLabel', () => {
  it('formats single price', () => {
    expect(
      formatShopListPriceLabel(
        { id: '1', name: 'A', price: 299, imageUrl: null },
        'od'
      )
    ).toBe('299 Kč');
  });

  it('formats variant from range', () => {
    expect(
      formatShopListPriceLabel(
        {
          id: '1',
          name: 'A',
          price: 100,
          imageUrl: null,
          hasVariants: true,
          priceFrom: 199,
          priceTo: 399,
        },
        'od'
      )
    ).toBe('od 199 Kč – 399 Kč');
  });
});