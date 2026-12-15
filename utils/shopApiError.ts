import type { ShopApiErrorCode } from '@real-barber/domain';
import { classifyShopApiError } from '@real-barber/domain';

import type { TranslationKey } from '@/locales';

const SHOP_ERROR_I18N: Record<ShopApiErrorCode, TranslationKey> = {
  cart_line_not_found: 'shopErrorCartLineNotFound',
  insufficient_stock: 'shopErrorInsufficientStock',
  variant_required: 'shopErrorVariantRequired',
  unknown: 'shopErrorUnknown',
};

export function shopApiErrorTranslationKey(err: unknown): TranslationKey {
  return SHOP_ERROR_I18N[classifyShopApiError(err)];
}