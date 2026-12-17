import { describe, expect, it } from 'vitest';

import {
  isShopPdpPath,
  shouldHideShopCartFloating,
  shouldTrackShopCartReturnPath,
} from '@/utils/shopCartChrome';

describe('shopCartChrome', () => {
  it('detects PDP paths', () => {
    expect(isShopPdpPath('/shop-product')).toBe(true);
    expect(isShopPdpPath('/shop-product?id=1')).toBe(true);
    expect(isShopPdpPath('/screens/shop/product/abc')).toBe(true);
    expect(isShopPdpPath('/eshop')).toBe(false);
  });

  it('hides floating on checkout and PDP', () => {
    expect(shouldHideShopCartFloating('/shop-checkout/cart')).toBe(true);
    expect(shouldHideShopCartFloating('/shop-checkout/order-2')).toBe(true);
    expect(shouldHideShopCartFloating('/screens/shop/cart')).toBe(true);
    expect(shouldHideShopCartFloating('/screens/shop/(checkout)/order-2')).toBe(true);
    expect(shouldHideShopCartFloating('/screens/shop/order-detail')).toBe(true);
    expect(shouldHideShopCartFloating('/purchases')).toBe(true);
    expect(shouldHideShopCartFloating('/profile/my-orders')).toBe(true);
    expect(shouldHideShopCartFloating('/screens/shop/my-orders')).toBe(true);
    expect(shouldHideShopCartFloating('/shop-product')).toBe(true);
    expect(shouldHideShopCartFloating('/eshop')).toBe(false);
    expect(shouldHideShopCartFloating('/profile')).toBe(true);
    expect(shouldHideShopCartFloating('/wallet')).toBe(false);
  });

  it('tracks return on catalog and PDP', () => {
    expect(shouldTrackShopCartReturnPath('/eshop')).toBe(true);
    expect(shouldTrackShopCartReturnPath('/shop-product')).toBe(true);
    expect(shouldTrackShopCartReturnPath('/shop-checkout/cart')).toBe(false);
    expect(shouldTrackShopCartReturnPath('/screens/shop/cart')).toBe(false);
    expect(shouldTrackShopCartReturnPath('/screens/shop/(checkout)/order-2')).toBe(false);
  });
});