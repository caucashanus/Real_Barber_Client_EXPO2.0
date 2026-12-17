import type { ShopCart } from '@real-barber/crm-client';

/** Parita web `shopCartItemCount` — CRM `itemCount`, jinak součet `lines[].quantity`. */
export function shopCartItemCount(cart: ShopCart | null | undefined): number {
  if (!cart) return 0;
  if (typeof cart.itemCount === 'number' && Number.isFinite(cart.itemCount)) {
    return cart.itemCount;
  }
  return (cart.lines ?? []).reduce((sum, line) => sum + (line.quantity ?? 0), 0);
}