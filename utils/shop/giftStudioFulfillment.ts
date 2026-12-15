import type { ShopProductDetail } from '@real-barber/crm-client';

import { readShopFulfillmentOptions } from '@/utils/shopProductUi';

export function supportsDigitalFulfillment(product: ShopProductDetail): boolean {
  return readShopFulfillmentOptions(product).includes('digital');
}

export function supportsPhysicalFulfillment(product: ShopProductDetail): boolean {
  return readShopFulfillmentOptions(product).includes('physical');
}