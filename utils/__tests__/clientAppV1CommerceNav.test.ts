import { describe, expect, it } from 'vitest';

import { parseClientAppV1CommerceNav } from '@/api/clientAppV1CommerceNav';

describe('parseClientAppV1CommerceNav', () => {
  it('parses commerce flags', () => {
    expect(
      parseClientAppV1CommerceNav({
        id: 'c1',
        commerce: { hasPurchases: true, activeOrdersCount: 2.7 },
      })
    ).toEqual({ hasPurchases: true, activeOrdersCount: 2 });
  });

  it('returns null when commerce missing', () => {
    expect(parseClientAppV1CommerceNav({ id: 'c1' })).toBeNull();
  });

  it('hasPurchases only when strictly true', () => {
    expect(
      parseClientAppV1CommerceNav({
        commerce: { hasPurchases: 1, activeOrdersCount: -1 },
      })
    ).toEqual({ hasPurchases: false, activeOrdersCount: 0 });
  });
});