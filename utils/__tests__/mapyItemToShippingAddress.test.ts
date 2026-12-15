import { describe, expect, it } from 'vitest';

import { mapyItemToShopShippingAddress } from '@/utils/mapy/mapyItemToShippingAddress';
import type { MapySuggestItem } from '@/utils/mapy/mapySuggestTypes';

describe('mapyItemToShopShippingAddress', () => {
  it('maps regional.address item like web test', () => {
    const item: MapySuggestItem = {
      type: 'regional.address',
      name: 'Týnská ulička 610/7',
      zip: '11000',
      regionalStructure: [
        { type: 'regional.municipality', name: 'Praha' },
        { type: 'regional.country', name: 'CZ', isoCode: 'CZ' },
      ],
    };
    expect(mapyItemToShopShippingAddress(item)).toEqual({
      street: 'Týnská ulička 610/7',
      city: 'Praha',
      postalCode: '11000',
      country: 'CZ',
    });
  });
});