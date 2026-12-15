import { describe, expect, it } from 'vitest';

import { isShopCheckoutFlowPath } from '@/utils/shopCheckoutPath';

describe('isShopCheckoutFlowPath', () => {
  it('matches Order 1–3 in home tabs and legacy stack', () => {
    expect(isShopCheckoutFlowPath('/shop-checkout/cart')).toBe(true);
    expect(isShopCheckoutFlowPath('/shop-checkout/order-2')).toBe(true);
    expect(isShopCheckoutFlowPath('/shop-checkout/order-3')).toBe(true);
    expect(isShopCheckoutFlowPath('/screens/shop/cart')).toBe(true);
    expect(isShopCheckoutFlowPath('/screens/shop/(checkout)/order-2')).toBe(true);
    expect(isShopCheckoutFlowPath('/screens/shop/catalog')).toBe(false);
    expect(isShopCheckoutFlowPath('/eshop')).toBe(false);
  });
});