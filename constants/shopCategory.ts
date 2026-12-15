/** Parita web `SHOP_GIFT_CATEGORY_TAG` + slug `/eshop/kategorie/darkove`. */
export const SHOP_GIFT_CATEGORY_SLUG = 'darkove' as const;
export const SHOP_GIFT_CATEGORY_TAG = 'Dárkové';
export const SHOP_CATALOG_PRODUCT_LIMIT = 100;

/** Stejný kontext jako tab Obchod — cesta pod `(tabs)/(home)`. */
export const SHOP_CATALOG_HOME_HREF = '/eshop' as const;

export function shopCategoryHref(slug: string): string {
  return `/eshop-category/${encodeURIComponent(slug.trim())}`;
}

export function isShopGiftsCategorySlug(slug: string): boolean {
  return slug.trim().toLowerCase() === SHOP_GIFT_CATEGORY_SLUG;
}