import type { ClientOrderSource } from '@real-barber/crm-client';

/**
 * Checkout kroky — stejné pořadí a logika jako web `/eshop/Order1` | `Order2` | `Order3`
 * (EN `/shop/Order1` …). V appce expo-router cesty níže; v kódu a docs používej názvy Order 1–3.
 *
 * Web reference: `shopOrderPaths.ts`, views `ShopCartView` / `ShopOrder2View` / `ShopOrder3View`.
 */

/** Order 1 — košík v HomeTabs (`eshop` chrome). Jen `useShopCart`, bez `ShopCheckoutProvider`. */
export const SHOP_ORDER_1_HREF = '/shop-checkout/cart' as const;

/** Order 2 — doprava / odběr + platba. */
export const SHOP_ORDER_2_HREF = '/shop-checkout/order-2' as const;

/** Order 3 — dodací / fakturační údaje + rekapitulace + submit. */
export const SHOP_ORDER_3_HREF = '/shop-checkout/order-3' as const;

/** Katalog — výchozí „zpět k nákupu“ z Order 1 (tab `/eshop`). */
export const SHOP_CATALOG_HREF = '/eshop' as const;

/** Legacy stack redirecty (deep link / staré odkazy). */
export const SHOP_ORDER_1_LEGACY_HREF = '/screens/shop/cart' as const;

/** Detail objednávky — `GET client/orders/{id}?source=…`. */
export function shopOrderDetailHref(
  orderId: string,
  source: ClientOrderSource = 'online'
): string {
  return `/screens/shop/order-detail?id=${encodeURIComponent(orderId)}&source=${encodeURIComponent(source)}`;
}