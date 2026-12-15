import type { ShopProductDetail } from '@real-barber/crm-client';

import { readShopVoucherExtras } from '@/utils/shopProductUi';
import type { DesignId } from '@/utils/shop/giftStudioOptions';
import { giftStudioDesignCode } from '@/utils/shop/giftStudioVoucherDesign';

export function resolveGiftStudioGiftWrapOptionId(
  product: ShopProductDetail,
  design: DesignId
): string | undefined {
  const extras = readShopVoucherExtras(product);
  const giftWrap = extras?.giftWrap;
  if (!giftWrap || typeof giftWrap !== 'object' || Array.isArray(giftWrap)) return undefined;
  const variants = (giftWrap as Record<string, unknown>).variants;
  if (!Array.isArray(variants) || !variants.length) return undefined;

  const code = giftStudioDesignCode(design);
  for (const item of variants) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const row = item as Record<string, unknown>;
    const variantCode = typeof row.code === 'string' ? row.code : '';
    if (variantCode.toLowerCase() === code.toLowerCase() && typeof row.id === 'string') {
      return row.id;
    }
  }

  const first = variants[0];
  if (first && typeof first === 'object' && !Array.isArray(first)) {
    const id = (first as Record<string, unknown>).id;
    return typeof id === 'string' ? id : undefined;
  }
  return undefined;
}