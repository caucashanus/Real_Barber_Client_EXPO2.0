import type { ShopCart, ShopCartResponse } from '@real-barber/crm-client';
import { useCallback, useContext, useMemo } from 'react';

import { ShopCartContext } from '@/contexts/ShopCartContext';

export function useShopCart() {
  const ctx = useContext(ShopCartContext);
  if (!ctx) {
    throw new Error('useShopCart: missing ShopCartProvider');
  }
  return ctx;
}

/** Součet quantity řádků; fallback na `cart.itemCount` z API (když lines neprojdou normalizací). */
export function shopCartBadgeCount(cart: ShopCart | null | undefined): number {
  if (!cart) return 0;
  const fromLines = (cart.lines ?? []).reduce(
    (sum, line) => sum + (line.quantity > 0 ? line.quantity : 0),
    0
  );
  if (fromLines > 0) return fromLines;
  if (typeof cart.itemCount === 'number' && cart.itemCount > 0) return cart.itemCount;
  return 0;
}

export function useShopCartBadgeCount(): number {
  const { cart } = useShopCart();
  return useMemo(() => shopCartBadgeCount(cart), [cart]);
}

/** Produktová ID s quantity > 0 — parita web `productIdsInCart` v `ShopCartBadgeProvider`. */
export function shopCartProductIds(cart: ShopCart | null | undefined): string[] {
  if (!cart?.lines?.length) return [];
  const ids = new Set<string>();
  for (const line of cart.lines) {
    if (line.quantity > 0 && line.productId) ids.add(line.productId);
  }
  return [...ids];
}

export function useShopProductIdsInCart(): string[] {
  const { cart } = useShopCart();
  return useMemo(() => shopCartProductIds(cart), [cart]);
}

export type ShopCartMutationOptions = {
  onSuccess?: (res: ShopCartResponse) => void;
};

export function useShopCartActions() {
  const { crm, refresh, setCartFromResponse } = useShopCart();

  const addLine = useCallback(
    async (
      body: Parameters<typeof crm.shop.addCartLine>[0],
      options?: ShopCartMutationOptions
    ) => {
      const res = await crm.shop.addCartLine(body);
      setCartFromResponse(res);
      options?.onSuccess?.(res);
      return res;
    },
    [crm.shop, setCartFromResponse]
  );

  const patchLine = useCallback(
    async (lineId: string, quantity: number, options?: ShopCartMutationOptions) => {
      const res = await crm.shop.patchCartLine(lineId, quantity);
      setCartFromResponse(res);
      options?.onSuccess?.(res);
      return res;
    },
    [crm.shop, setCartFromResponse]
  );

  const deleteLine = useCallback(
    async (lineId: string, options?: ShopCartMutationOptions) => {
      const res = await crm.shop.deleteCartLine(lineId);
      setCartFromResponse(res);
      options?.onSuccess?.(res);
      return res;
    },
    [crm.shop, setCartFromResponse]
  );

  return {
    refresh,
    addLine,
    patchLine,
    deleteLine,
  };
}