import type { ShopCheckoutOrderResponse } from '@real-barber/crm-client';
import { router } from 'expo-router';

import { shopOrderDetailHref } from '@/constants/shopOrderPaths';

/** Po úspěšném checkout/orders — vždy detail objednávky (jako booking-detail po rezervaci). */
export function finishShopCheckoutOrder(order: ShopCheckoutOrderResponse): void {
  const id = order.id?.trim();
  if (!id) {
    if (__DEV__) console.warn('[finishShopCheckoutOrder] missing order.id');
    return;
  }
  router.replace(shopOrderDetailHref(id) as never);
}