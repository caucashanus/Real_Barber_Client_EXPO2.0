import type { ShopProductDetail } from '@real-barber/crm-client';
import { formatPriceMinor } from '@real-barber/domain';

import {
  readShopProductCurrency,
  readShopProductPriceMinor,
  readShopProductVariants,
  type ShopProductVariant,
} from '@/utils/shopProductDetail';

export function findShopVariant(
  product: ShopProductDetail,
  variantId: string
): ShopProductVariant | null {
  return readShopProductVariants(product).find((v) => v.id === variantId) ?? null;
}

export function pickDefaultShopVariantId(variants: ShopProductVariant[]): string | null {
  const inStock = variants.find((v) => v.inStock);
  if (inStock) return inStock.id;
  return variants[0]?.id ?? null;
}

export function formatShopDetailPriceLabel(
  product: ShopProductDetail,
  selectedVariantId: string | null,
  locale: string,
  fromPriceLabel: string
): string | null {
  const currency = readShopProductCurrency(product);
  const variants = readShopProductVariants(product);
  if (variants.length > 0) {
    if (selectedVariantId) {
      const v = variants.find((x) => x.id === selectedVariantId);
      if (v?.priceMinor != null) return formatPriceMinor(v.priceMinor, currency, locale);
    }
    const prices = variants
      .map((v) => v.priceMinor)
      .filter((p): p is number => p != null);
    if (prices.length === 0) return null;
    const min = Math.min(...prices);
    return `${fromPriceLabel} ${formatPriceMinor(min, currency, locale)}`;
  }
  const base = readShopProductPriceMinor(product);
  return base != null ? formatPriceMinor(base, currency, locale) : null;
}