import type { ShopCart } from '@real-barber/crm-client';
import { shopOrderSkipsShippingStep } from '@real-barber/domain';
import { router } from 'expo-router';

import {
  SHOP_CATALOG_HREF,
  SHOP_ORDER_1_HREF,
  SHOP_ORDER_2_HREF,
  SHOP_ORDER_3_HREF,
} from '@/constants/shopOrderPaths';
import { isShopCheckoutFlowPath } from '@/utils/shopCheckoutPath';
import { navigateToShopCartWithReturn } from '@/utils/shopCartReturnHref';

export function shopCartHasLines(cart: ShopCart | null | undefined): boolean {
  return (cart?.lines?.length ?? 0) > 0;
}

export function shopOrderCheckoutContinueHref(cart: ShopCart | null): string {
  if (shopOrderSkipsShippingStep(cart)) return SHOP_ORDER_3_HREF;
  return SHOP_ORDER_2_HREF;
}

export function navigateShopOrderContinue(cart: ShopCart | null) {
  router.push(shopOrderCheckoutContinueHref(cart) as never);
}

/** Zpět v checkoutu — `back()` kvůli opačné slide animaci (zleva doprava). */
export function navigateShopCheckoutBack(fromOrder: 2 | 3, cart: ShopCart | null) {
  if (router.canGoBack()) {
    router.back();
    return;
  }

  const fallback =
    fromOrder === 2 || shopOrderSkipsShippingStep(cart)
      ? SHOP_ORDER_1_HREF
      : SHOP_ORDER_2_HREF;
  router.replace(fallback as never);
}

export function leaveCheckoutIfCartEmpty(cart: ShopCart | null | undefined): boolean {
  if (shopCartHasLines(cart)) return false;
  router.replace(SHOP_CATALOG_HREF as never);
  return true;
}

/** Uvnitř checkout flow — replace Order 1 (bez vrstvení historie). */
export function navigateToShopOrderCart(fromHref?: string | null) {
  if (fromHref && !isShopCheckoutFlowPath(fromHref)) {
    navigateToShopCartWithReturn(fromHref);
    return;
  }
  router.replace(SHOP_ORDER_1_HREF as never);
}