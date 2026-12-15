import type { CrmClient, ShopProductDetail } from '@real-barber/crm-client';

import { SHOP_GIFT_CATEGORY_TAG } from '@/constants/shopCategory';
import { readShopFulfillmentOptions, readShopVoucherExtras } from '@/utils/shopProductUi';
import { hasVoucherPresentation } from '@/utils/shop/voucherPresentation';

function scoreVoucherProduct(product: ShopProductDetail): number {
  let score = 0;
  const extras = readShopVoucherExtras(product);
  if (extras) score += 100;
  if (extras?.pricingMode === 'open_amount') score += 50;
  if (readShopFulfillmentOptions(product).includes('digital')) score += 10;
  return score;
}

/** Hlavní voucher produkt pro Gift Studio (parita web `fetchVoucherLandingProduct`). */
export async function fetchVoucherLandingProduct(
  shop: CrmClient['shop']
): Promise<ShopProductDetail | null> {
  const list = await shop.listProducts({ tag: SHOP_GIFT_CATEGORY_TAG, limit: 50 });
  const details = await Promise.all(list.map((item) => shop.getProductDetail(item.id, 0)));
  const candidates = details
    .map((res) => res?.product ?? null)
    .filter((p): p is ShopProductDetail => p !== null && hasVoucherPresentation(p));
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => scoreVoucherProduct(b) - scoreVoucherProduct(a));
  return candidates[0] ?? null;
}