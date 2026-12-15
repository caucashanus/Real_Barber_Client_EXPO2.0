import type { ShopAddCartLineBody } from '@real-barber/crm-client';

/** Parita web `buildAddToCartPayload` — merch PDP sticky. */
export function buildShopMerchAddToCartPayload(input: {
  productId: string;
  variantId?: string | null;
  quantity?: number;
}): ShopAddCartLineBody {
  return {
    productId: input.productId,
    quantity: input.quantity ?? 1,
    lineType: 'merchandise',
    ...(input.variantId ? { variantId: input.variantId } : {}),
  };
}