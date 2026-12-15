import type { ShopProductDetail } from '@real-barber/crm-client';
import React, { createContext, useContext, useMemo, type ReactNode } from 'react';

import {
  giftStudioDefaultPresetCzk,
  giftStudioOpenAmountBounds,
  giftStudioPresetAmountsCzk,
} from '@/utils/shop/giftStudioAmount';
import {
  supportsDigitalFulfillment,
  supportsPhysicalFulfillment,
} from '@/utils/shop/giftStudioFulfillment';
import { hasVoucherPresentation, isFixedAmountVoucher } from '@/utils/shop/voucherPresentation';

export type GiftStudioProductContextValue = {
  product: ShopProductDetail | null;
  ready: boolean;
  presetAmountsCzk: number[];
  defaultPresetCzk: number;
  bounds: ReturnType<typeof giftStudioOpenAmountBounds>;
  canDigital: boolean;
  canPhysical: boolean;
  fixedAmountOnly: boolean;
};

const GiftStudioProductContext = createContext<GiftStudioProductContextValue | null>(null);

export function GiftStudioProductProvider({
  product,
  children,
}: {
  product: ShopProductDetail | null;
  children: ReactNode;
}) {
  const value = useMemo((): GiftStudioProductContextValue => {
    const voucherProduct = product && hasVoucherPresentation(product) ? product : null;
    const presetAmountsCzk = giftStudioPresetAmountsCzk(voucherProduct);
    return {
      product: voucherProduct,
      ready: true,
      presetAmountsCzk,
      defaultPresetCzk: giftStudioDefaultPresetCzk(presetAmountsCzk),
      bounds: giftStudioOpenAmountBounds(voucherProduct),
      canDigital: voucherProduct ? supportsDigitalFulfillment(voucherProduct) : true,
      canPhysical: voucherProduct ? supportsPhysicalFulfillment(voucherProduct) : true,
      fixedAmountOnly: voucherProduct ? isFixedAmountVoucher(voucherProduct) : false,
    };
  }, [product]);

  return (
    <GiftStudioProductContext.Provider value={value}>{children}</GiftStudioProductContext.Provider>
  );
}

export function useGiftStudioProduct() {
  const ctx = useContext(GiftStudioProductContext);
  if (!ctx) {
    throw new Error('useGiftStudioProduct musí být uvnitř GiftStudioProductProvider');
  }
  return ctx;
}