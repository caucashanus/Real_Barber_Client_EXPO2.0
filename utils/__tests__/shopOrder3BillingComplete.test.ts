import { describe, expect, it } from 'vitest';

import { isShopOrder3BillingComplete } from '@/utils/shop/shopOrder3BillingComplete';

describe('isShopOrder3BillingComplete', () => {
  const base = {
    firstName: 'Jan',
    lastName: 'Novák',
    email: '',
    countryCode: '+420',
    phone: '777123456',
  };

  it('accepts valid phone and optional email', () => {
    expect(isShopOrder3BillingComplete(base)).toBe(true);
    expect(isShopOrder3BillingComplete({ ...base, email: 'jan@example.com' })).toBe(true);
  });

  it('rejects invalid email when provided', () => {
    expect(isShopOrder3BillingComplete({ ...base, email: 'not-an-email' })).toBe(false);
  });

  it('requires names', () => {
    expect(isShopOrder3BillingComplete({ ...base, firstName: '' })).toBe(false);
  });
});