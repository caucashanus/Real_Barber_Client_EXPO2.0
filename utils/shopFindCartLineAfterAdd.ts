import type { ShopAddCartLineBody, ShopCartLine, ShopCartResponse } from '@real-barber/crm-client';

/** Parita web `findCartLineAfterAdd` po `addShopCartLine`. */
export function findShopCartLineAfterAdd(
  response: ShopCartResponse,
  payload: ShopAddCartLineBody
): ShopCartLine | null {
  const lines = response.cart.lines ?? [];
  const hintedId = response.lineId?.trim();
  if (hintedId) {
    const byId = lines.find((line) => line.id === hintedId);
    if (byId) return byId;
  }

  const variantKey = payload.variantId?.trim() || null;
  const exact = lines.find(
    (line) =>
      line.productId === payload.productId &&
      (line.variantId?.trim() || null) === variantKey
  );
  if (exact) return exact;

  return lines.find((line) => line.productId === payload.productId) ?? null;
}