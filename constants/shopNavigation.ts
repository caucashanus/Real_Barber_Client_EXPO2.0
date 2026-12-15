import {
  SHOP_ORDER_1_HREF,
  SHOP_ORDER_2_HREF,
  SHOP_ORDER_3_HREF,
  SHOP_CATALOG_HREF,
} from '@/constants/shopOrderPaths';

/** Parita web `/u/{slug}/nakupy` — seznam objednávek (přihlášený klient). */
export const SHOP_MY_ORDERS_HREF = '/profile/my-orders' as const;

/** Veřejný katalog jako záložka v HomeTabs (`eshop.tsx`), ne stack `screens/shop/catalog`. */
export const SHOP_ESHOP_HOME_HREF = '/eshop' as const;

/** Order 1 (web `/eshop/Order1`) — alias pro odkazy „do košíku“. */
export const SHOP_CART_HREF = SHOP_ORDER_1_HREF;

export { SHOP_ORDER_1_HREF, SHOP_ORDER_2_HREF, SHOP_ORDER_3_HREF, SHOP_CATALOG_HREF };