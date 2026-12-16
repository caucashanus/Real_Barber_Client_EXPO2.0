import type { ShopProductDetail } from '@real-barber/crm-client';

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function readShopFulfillmentOptions(product: ShopProductDetail): string[] {
  const row = asRecord(product);
  const raw = row?.fulfillmentOptions;
  if (!Array.isArray(raw)) return [];
  return raw.map((v) => (typeof v === 'string' ? v.trim().toLowerCase() : '')).filter(Boolean);
}

export function supportsDigitalFulfillment(product: ShopProductDetail): boolean {
  return readShopFulfillmentOptions(product).includes('digital');
}

/** Parita web `isDigitalVoucherProduct` — digitální poukaz → Gift Studio. */
export function isDigitalVoucherProduct(product: ShopProductDetail): boolean {
  return !isShopMerchProduct(product) && supportsDigitalFulfillment(product);
}

export function readShopVoucherExtras(product: ShopProductDetail): Record<string, unknown> | null {
  const row = asRecord(product);
  return asRecord(row?.voucherExtras);
}

/** Web `hasVoucherPresentation`. */
export function hasShopVoucherPresentation(product: ShopProductDetail): boolean {
  return readShopFulfillmentOptions(product).length > 0 || readShopVoucherExtras(product) != null;
}

/** Web `isMerchProduct` — klasický merch PDP. */
export function isShopMerchProduct(product: ShopProductDetail): boolean {
  return !hasShopVoucherPresentation(product);
}

export function readShopHasVariants(product: ShopProductDetail): boolean {
  const row = asRecord(product);
  if (row?.hasVariants === true) return true;
  const variants = row?.variants;
  return Array.isArray(variants) && variants.length > 0;
}

export type ShopProductCategoryRef = { id: string; name: string; slug: string };

export function readShopProductCategories(product: ShopProductDetail): ShopProductCategoryRef[] {
  const row = asRecord(product);
  const raw = row?.categories;
  if (!Array.isArray(raw)) return [];
  const out: ShopProductCategoryRef[] = [];
  for (const item of raw) {
    const cat = asRecord(item);
    if (!cat) continue;
    const id = typeof cat.id === 'string' ? cat.id.trim() : '';
    const name = typeof cat.name === 'string' ? cat.name.trim() : '';
    const slug = typeof cat.slug === 'string' ? cat.slug.trim() : '';
    if (id && name) out.push({ id, name, slug: slug || id });
  }
  return out;
}

export function primaryShopProductCategory(
  categories: ShopProductCategoryRef[]
): ShopProductCategoryRef | null {
  return categories[0] ?? null;
}