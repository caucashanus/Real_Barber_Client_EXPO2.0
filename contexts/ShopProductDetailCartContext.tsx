import type { ShopAddCartLineBody, ShopCartResponse, ShopProductDetail } from '@real-barber/crm-client';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ActionSheetRef } from 'react-native-actions-sheet';

import ShopProductAddedToCartDrawer, {
  type ShopAddedToCartSnapshot,
} from '@/components/shop/detail/ShopProductAddedToCartDrawer';
import { useShopCartActions } from '@/hooks/useShopCart';
import { buildShopMerchAddToCartPayload } from '@/utils/shopCartLine';
import { buildShopProductGallerySlides } from '@/utils/shopProductMedia';
import { findShopCartLineAfterAdd } from '@/utils/shopFindCartLineAfterAdd';

type AddToCartInput = {
  product: ShopProductDetail;
  variantId: string | null;
  quantity?: number;
};

export type ShopProductDetailCartContextValue = {
  addToCart: (input: AddToCartInput) => Promise<ShopCartResponse>;
};

const ShopProductDetailCartContext = createContext<ShopProductDetailCartContextValue | null>(null);

function toSnapshot(
  product: ShopProductDetail,
  line: NonNullable<ReturnType<typeof findShopCartLineAfterAdd>>,
  currency: string,
  payload: ShopAddCartLineBody
): ShopAddedToCartSnapshot {
  const fallbackImage =
    buildShopProductGallerySlides(product).find((slide) => slide.kind === 'image')?.url ?? null;

  return {
    lineId: line.id,
    productId: line.productId,
    variantId: line.variantId?.trim() || payload.variantId?.trim() || null,
    productName: product.name,
    label: line.label?.trim() || product.name,
    imageUrl: line.imageUrl ?? fallbackImage,
    quantity: line.quantity,
    unitPriceMinor: line.unitPriceMinor,
    lineAmountMinor: line.lineAmountMinor,
    currency: currency || 'CZK',
    isVoucher: false,
    payload,
  };
}

export function ShopProductDetailCartProvider({ children }: { children: React.ReactNode }) {
  const { addLine } = useShopCartActions();
  const drawerRef = useRef<ActionSheetRef>(null);
  const [snapshot, setSnapshot] = useState<ShopAddedToCartSnapshot | null>(null);
  const [openSeq, setOpenSeq] = useState(0);

  useEffect(() => {
    if (!snapshot || openSeq === 0) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => drawerRef.current?.show());
    });
    return () => {
      cancelAnimationFrame(outer);
      if (inner) cancelAnimationFrame(inner);
    };
  }, [openSeq, snapshot]);

  const addToCart = useCallback(
    async (input: AddToCartInput) => {
      const payload = buildShopMerchAddToCartPayload({
        productId: input.product.id,
        variantId: input.variantId,
        quantity: input.quantity,
      });
      const res = await addLine(payload);
      const line = findShopCartLineAfterAdd(res, payload);
      if (!line) throw new Error('cart_line_not_found');

      setSnapshot(toSnapshot(input.product, line, res.cart.currency, payload));
      setOpenSeq((n) => n + 1);
      return res;
    },
    [addLine]
  );

  const value = useMemo(() => ({ addToCart }), [addToCart]);

  return (
    <ShopProductDetailCartContext.Provider value={value}>
      {children}
      <ShopProductAddedToCartDrawer
        ref={drawerRef}
        snapshot={snapshot}
        onSnapshotChange={setSnapshot}
        onCloseAndClear={() => setSnapshot(null)}
      />
    </ShopProductDetailCartContext.Provider>
  );
}

export function useShopProductDetailCart(): ShopProductDetailCartContextValue {
  const ctx = useContext(ShopProductDetailCartContext);
  if (!ctx) {
    throw new Error('useShopProductDetailCart: missing ShopProductDetailCartProvider');
  }
  return ctx;
}