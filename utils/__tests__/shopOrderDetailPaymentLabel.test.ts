import { describe, expect, it } from 'vitest';

import {
  resolveShopOrderDisplayPaymentMethod,
  shopOrderDetailPaymentMethodLabel,
} from '@/utils/shop/shopOrderDetailPaymentLabel';

const t = (key: string) => key;

describe('resolveShopOrderDisplayPaymentMethod', () => {
  it('prefers remainder over payment.method', () => {
    expect(resolveShopOrderDisplayPaymentMethod('manual', 'qr_bank_transfer')).toBe('manual');
  });

  it('falls back to payment.method when remainder empty', () => {
    expect(resolveShopOrderDisplayPaymentMethod('', '  CARD_ONLINE ')).toBe('card_online');
  });
});

describe('shopOrderDetailPaymentMethodLabel', () => {
  it('maps manual to checkout copy, never raw key', () => {
    expect(shopOrderDetailPaymentMethodLabel(null, 'manual', t)).toBe(
      'shopCheckoutPaymentMethodManual'
    );
  });

  it('maps comgate to online card', () => {
    expect(shopOrderDetailPaymentMethodLabel('comgate', null, t)).toBe(
      'shopOrderDetailPaymentCardOnline'
    );
  });

  it('returns em dash for unknown api keys', () => {
    expect(shopOrderDetailPaymentMethodLabel('unknown_gateway', null, t)).toBe('—');
  });
});