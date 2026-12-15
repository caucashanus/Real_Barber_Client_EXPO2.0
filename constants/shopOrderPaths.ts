import type { ClientOrderSource } from '@real-barber/crm-client';

/**
 * Checkout kroky — stejné pořadí a logika jako web `/eshop/Order1` | `Order2` | `Order3`
 * (EN `/shop/Order1` …). V appce expo-router cesty níže; v kódu a docs používej názvy Order 1–3.
 *
 * Web reference: `shopOrderPaths.ts`, views `ShopCartView` / `ShopOrder2View` / `ShopOrder3View`.
 */

/** Order 1 — košík (`ShopCartView`). Jen `useShopCart`, bez `ShopCheckoutProvider`. */
export const SHOP_ORDER_1_HREF = '/screens/shop/cart' as const;

/** Order 2 — doprava / odběr + platba (`ShopOrder2View`). */
export const SHOP_ORDER_2_HREF = '/screens/shop/order-2' as const;

/** Order 3 — dodací / fakturační údaje + rekapitulace + submit (`ShopOrder3View`). */
export const SHOP_ORDER_3_HREF = '/screens/shop/order-3' as const;

/** Katalog — výchozí „zpět k nákupu“ z Order 1, pokud není uložen return z PDP. */
export const SHOP_CATALOG_HREF = '/screens/shop/catalog' as const;

/** Detail objednávky — `GET client/orders/{id}?source=…`. */
export function shopOrderDetailHref(
  orderId: string,
  source: ClientOrderSource = 'online'
): string {
  return `/screens/shop/order-detail?id=${encodeURIComponent(orderId)}&source=${encodeURIComponent(source)}`;
}