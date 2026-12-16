import { describe, expect, it } from 'vitest';

import type { ShopOrderDetailUi } from '@/utils/shop/shopOrderDetailUi';
import {
  resolveShopOrderDisplayPaymentMethod,
  shopOrderDetailPaymentMethodLabel,
} from '@/utils/shop/shopOrderDetailPaymentLabel';

const t = (key: string) => key;

const unpaidPayment = {
  status: 'unpaid',
  method: 'manual',
  paidAt: null,
  deadlineAt: null,
} satisfies ShopOrderDetailUi['payment'];

describe('resolveShopOrderDisplayPaymentMethod', () => {
  it('prefers remainder over payment.method', () => {
    expect(resolveShopOrderDisplayPaymentMethod('manual', 'qr_bank_transfer')).toBe('manual');
  });

  it('falls back to payment.method when remainder empty', () => {
    expect(resolveShopOrderDisplayPaymentMethod('', '  CARD_ONLINE ')).toBe('card_online');
  });
});

describe('shopOrderDetailPaymentMethodLabel', () => {
  it('maps manual to checkout copy when unpaid', () => {
    expect(
      shopOrderDetailPaymentMethodLabel(
        {
          paymentState: 'unpaid',
          paymentMethod: null,
          remainderPaymentMethod: null,
          payment: unpaidPayment,
        },
        t
      )
    ).toBe('shopCheckoutPaymentMethodManual');
  });

  it('maps paid cash from root paymentMethod, not manual legacy', () => {
    expect(
      shopOrderDetailPaymentMethodLabel(
        {
          paymentState: 'paid',
          paymentMethod: 'cash',
          remainderPaymentMethod: null,
          payment: { ...unpaidPayment, status: 'paid', method: 'manual' },
        },
        t
      )
    ).toBe('shopPaymentCash');
  });

  it('returns null for unknown api keys', () => {
    expect(
      shopOrderDetailPaymentMethodLabel(
        {
          paymentState: 'unpaid',
          paymentMethod: null,
          remainderPaymentMethod: 'unknown_gateway',
          payment: { ...unpaidPayment, method: 'unknown_gateway' },
        },
        t
      )
    ).toBeNull();
  });
});