import { router } from 'expo-router';
import { useCallback } from 'react';

import { LOGIN_PATH } from '@/constants/authRoutes';
import { useAuth } from '@/contexts/AuthContext';
import { useShopCrm } from '@/contexts/ShopCrmContext';
import { useShopCartActions } from '@/hooks/useShopCart';
import { openGiftStudioWebView } from '@/utils/openGiftStudioWebView';
import {
  decideShopCatalogAdd,
  readShopListItemHasVariants,
  shopProductPdpHref,
} from '@/utils/shopCatalogAddToCart';

export type ShopCatalogAddToCartInput = {
  productId: string;
  hasVariants?: boolean;
  /** Raw list row — `hasVariants` z API, když není v props. */
  listItem?: Record<string, unknown>;
};

export function useShopCatalogAddToCart() {
  const { apiToken } = useAuth();
  const crm = useShopCrm();
  const { addLine, refresh } = useShopCartActions();

  const addFromCatalog = useCallback(
    async (input: ShopCatalogAddToCartInput) => {
      const productId = input.productId.trim();
      if (!productId) return;

      if (!apiToken) {
        router.push(LOGIN_PATH as never);
        return;
      }

      const listHasVariants =
        input.hasVariants === true ||
        (input.listItem ? readShopListItemHasVariants(input.listItem) : false);

      if (listHasVariants) {
        router.push(shopProductPdpHref(productId) as never);
        return;
      }

      const detail = await crm.shop.getProduct(productId);
      if (!detail) {
        throw new Error('shop_product_not_found');
      }

      const outcome = decideShopCatalogAdd(productId, detail);

      if (outcome.type === 'navigate_pdp') {
        router.push(shopProductPdpHref(outcome.productId) as never);
        return;
      }

      if (outcome.type === 'open_gift_studio') {
        openGiftStudioWebView({ productId });
        return;
      }

      await addLine(outcome.body);
      await refresh({ force: true });
    },
    [addLine, apiToken, crm.shop, refresh]
  );

  return { addFromCatalog };
}