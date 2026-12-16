import { describe, expect, it } from 'vitest';

import { shopOrderShowPaymentActions } from '@/utils/shop/shopOrderPaymentInstructions';

describe('shopOrderShowPaymentActions', () => {
  it('requires unpaid', () => {
    expect(
      shopOrderShowPaymentActions(
        { paymentState: 'paid', paymentInstructions: { variableSymbol: '1', amountMinor: 100, currency: 'CZK', accountNumber: null, iban: null, swift: null, accountName: null, message: null, paymentDeadlineAt: null, qrImageUrl: null, qrPayload: null } },
        true,
        true
      )
    ).toBe(false);
  });

  it('shows when paymentInstructions present', () => {
    expect(
      shopOrderShowPaymentActions(
        { paymentState: 'unpaid', paymentInstructions: { variableSymbol: '1', amountMinor: 100, currency: 'CZK', accountNumber: '1/0100', iban: null, swift: null, accountName: null, message: null, paymentDeadlineAt: null, qrImageUrl: null, qrPayload: null } },
        false,
        false
      )
    ).toBe(true);
  });

  it('shows when can pay online', () => {
    expect(
      shopOrderShowPaymentActions({ paymentState: 'unpaid', paymentInstructions: null }, true, true)
    ).toBe(true);
  });
});