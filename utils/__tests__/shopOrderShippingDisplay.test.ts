import { describe, expect, it } from 'vitest';

import { shopOrderShippingDisplay } from '@/utils/shop/shopOrderFulfillmentDetail';

const base = {
  country: null,
  carrier: null,
  trackingNumber: null,
};

describe('shopOrderShippingDisplay', () => {
  it('structured fields — jméno, ulice, telefon zvlášť', () => {
    expect(
      shopOrderShippingDisplay({
        ...base,
        recipientName: 'Jan Novák',
        formattedAddress: 'Jan Novák, Vodičkova 12, 110 00 Praha 1',
        street: 'Vodičkova 12',
        city: 'Praha 1',
        postalCode: '110 00',
        phone: '+420 123 456 789',
      })
    ).toEqual({
      recipientName: 'Jan Novák',
      addressLine: 'Vodičkova 12, 110 00, Praha 1',
      phone: '+420 123 456 789',
      carrierLine: null,
    });
  });

  it('jen formattedAddress — jméno z pole, adresa bez prefixu', () => {
    expect(
      shopOrderShippingDisplay({
        ...base,
        recipientName: 'Jan Novák',
        formattedAddress: 'Jan Novák, Vodičkova 12, 110 00 Praha 1',
        street: null,
        city: null,
        postalCode: null,
        phone: '+420 111',
      })
    ).toEqual({
      recipientName: 'Jan Novák',
      addressLine: 'Vodičkova 12, 110 00 Praha 1',
      phone: '+420 111',
      carrierLine: null,
    });
  });
});