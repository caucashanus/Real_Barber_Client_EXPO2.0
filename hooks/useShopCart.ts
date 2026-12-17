import type { ShopCart, ShopCartResponse } from '@real-barber/crm-client';
import { useCallback, useContext, useMemo } from 'react';

import { ShopCartContext } from '@/contexts/ShopCartContext';
import { shopCartItemCount } from '@/utils/shop/shopCartItemCount';

export function useShopCart() {
  const ctx = useContext(ShopCartContext);
  if (!ctx) {
    throw new Error('useShopCart: missing ShopCartProvider');
  }
  return ctx;
}

/** Badge / FAB — stejná priorita jako web `ShopCartBadgeProvider`. */
export function shopCartBadgeCount(cart: ShopCart | null | undefined): number {
  return shopCartItemCount(cart);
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