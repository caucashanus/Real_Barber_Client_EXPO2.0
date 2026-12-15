import { router } from 'expo-router';

import type { ShopAddCartLineBody, ShopProductDetail } from '@real-barber/crm-client';

import { openGiftStudioWebView } from '@/utils/openGiftStudioWebView';
import {
  decideShopOrderLineAdd,
  shopProductPdpHref,
} from '@/utils/shopCatalogAddToCart';

type CartActions = {
  addLine: (body: ShopAddCartLineBody) => Promise<unknown>;
  refresh: (opts?: { force?: boolean }) => Promise<void>;
};

type CrmShop = {
  getProduct: (productId: string) => Promise<ShopProductDetail | null>;
};

/** Parita web `addShopProductIdToCart` — qty 1, default varianta, poukaz → Gift Studio. */
export async function addShopProductIdToCart(
  productId: string,
  crmShop: CrmShop,
  cart: CartActions
): Promise<'added' | 'navigated'> {
  const id = productId.trim();
  if (!id) throw new Error('shop_product_not_found');

  const detail = await crmShop.getProduct(id);
  if (!detail) throw new Error('shop_product_not_found');

  const outcome = decideShopOrderLineAdd(id, detail);

  if (outcome.type === 'navigate_pdp') {
    router.push(shopProductPdpHref(outcome.productId) as never);
    return 'navigated';
  }

  if (outcome.type === 'open_gift_studio') {
    openGiftStudioWebView({ productId: id });
    return 'navigated';
  }

  await cart.addLine(outcome.body);
  await cart.refresh({ force: true });
  return 'added';
}