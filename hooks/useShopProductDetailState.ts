import type { ShopProductDetail } from '@real-barber/crm-client';
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  readVariantStock,
  shopMerchCanPurchase,
  shopMerchSoldOut,
} from '@/utils/shopMerchAvailability';
import { readShopProductVariants } from '@/utils/shopProductDetail';
import { pickDefaultShopVariantId } from '@/utils/shopVariants';
import { readShopHasVariants } from '@/utils/shopProductUi';

export function useShopProductDetailState(product: ShopProductDetail | null) {
  const variants = useMemo(
    () => (product ? readShopProductVariants(product) : []),
    [product]
  );

  const hasVariants = product ? readShopHasVariants(product) && variants.length > 0 : false;

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);

  useEffect(() => {
    if (!product) {
      setSelectedVariantId(null);
      return;
    }
    if (variants.length > 0) {
      setSelectedVariantId(pickDefaultShopVariantId(variants));
    } else {
      setSelectedVariantId(null);
    }
  }, [product, variants]);

  const needsVariant = hasVariants && !selectedVariantId;

  const stockCount = useMemo(() => {
    if (!product) return 0;
    return readVariantStock(product, selectedVariantId);
  }, [product, selectedVariantId]);

  const canPurchase = useMemo(() => {
    if (!product) return false;
    return shopMerchCanPurchase(product, selectedVariantId, variants);
  }, [product, selectedVariantId, variants]);

  const soldOut = useMemo(() => {
    if (!product) return true;
    return shopMerchSoldOut(product, selectedVariantId, variants);
  }, [product, selectedVariantId, variants]);

  const selectVariant = useCallback((variantId: string) => {
    setSelectedVariantId(variantId);
  }, []);

  return {
    variants,
    hasVariants,
    selectedVariantId,
    selectVariant,
    needsVariant,
    stockCount,
    canPurchase,
    soldOut,
  } as const;
}