import type {
  ShopAddCartLineBody,
  ShopCart,
  ShopProductDetail,
  ShopProductListItem,
} from '@real-barber/crm-client';

import {
  readShopProductPriceMinor,
  readShopProductVariants,
} from '@/utils/shopProductDetail';
import {
  hasShopVoucherPresentation,
  isDigitalVoucherProduct,
} from '@/utils/shopProductUi';

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const t = value.trim();
  return t.length > 0 ? t : null;
}

function readBool(value: unknown): boolean {
  return value === true;
}

export function readShopListItemHasVariants(item: ShopProductListItem | Record<string, unknown>): boolean {
  const row = asRecord(item);
  if (!row) return false;
  if (readBool(row.hasVariants)) return true;
  const variants = row.variants;
  return Array.isArray(variants) && variants.length > 1;
}

export function isProductInShopCart(cart: ShopCart | null | undefined, productId: string): boolean {
  if (!cart?.lines?.length) return false;
  const id = productId.trim();
  return cart.lines.some((line) => line.productId === id && line.quantity > 0);
}

export type ShopCatalogAddOutcome =
  | { type: 'navigate_pdp'; productId: string }
  | { type: 'open_gift_studio' }
  | { type: 'add_line'; body: ShopAddCartLineBody };

function readProductUi(detail: ShopProductDetail): Record<string, unknown> {
  const row = asRecord(detail);
  return asRecord(row?.productUi) ?? asRecord(row?.ui) ?? {};
}

function isVoucherProduct(detail: ShopProductDetail, slug: string): boolean {
  const row = asRecord(detail) ?? {};
  const ui = readProductUi(detail);
  const kind = (
    readString(row.kind) ??
    readString(row.productKind) ??
    readString(ui.kind) ??
    ''
  ).toLowerCase();
  if (kind.includes('voucher') || kind === 'gift') return true;
  if (readBool(row.isVoucher) || readBool(ui.isVoucher)) return true;
  const s = slug.toLowerCase();
  return s.includes('poukaz') || s.includes('voucher');
}

function isOpenAmountProduct(detail: ShopProductDetail): boolean {
  const row = asRecord(detail) ?? {};
  const ui = readProductUi(detail);
  return (
    readBool(row.openAmount) ||
    readBool(row.isOpenAmount) ||
    readBool(row.configurable) ||
    readBool(ui.openAmount) ||
    readBool(ui.configurable)
  );
}

function readFulfillmentMode(detail: ShopProductDetail): string {
  const row = asRecord(detail) ?? {};
  const ui = readProductUi(detail);
  return (readString(row.fulfillmentMode) ?? readString(ui.fulfillmentMode) ?? '').toLowerCase();
}

/** Parita web `addShopListProductToCart` (seo-starter) — rozhodnutí po načtení detailu. */
export function decideShopCatalogAdd(productId: string, detail: ShopProductDetail): ShopCatalogAddOutcome {
  const row = asRecord(detail) ?? {};
  const ui = readProductUi(detail);
  const slug = readString(row.slug) ?? '';
  const variants = readShopProductVariants(detail);

  if (readBool(row.hasVariants) || variants.length > 1) {
    return { type: 'navigate_pdp', productId };
  }

  const variantStrategy = readString(ui.variantStrategy) ?? readString(row.variantStrategy);
  if (variantStrategy === 'navigate') {
    return { type: 'navigate_pdp', productId };
  }

  // Stejně jako tap na PDP (`hasShopVoucherPresentation` → Gift Studio), ne přímý řádek do košíku.
  if (hasShopVoucherPresentation(detail) || isDigitalVoucherProduct(detail)) {
    return { type: 'open_gift_studio' };
  }

  const catalogAction = readString(ui.catalogAction) ?? readString(row.catalogAction);
  const quickAdd =
    ui.quickAddFromCatalog === true
      ? true
      : ui.quickAddFromCatalog === false
        ? false
        : null;

  if (isVoucherProduct(detail, slug)) {
    const fulfillment = readFulfillmentMode(detail);
    const openAmount = isOpenAmountProduct(detail);
    const digital = fulfillment === 'digital_only' || readBool(ui.digitalVoucher);

    if (
      catalogAction === 'gift_studio' ||
      slug.toLowerCase().includes('darkovy-poukaz') ||
      (digital && openAmount)
    ) {
      return { type: 'open_gift_studio' };
    }

    if (quickAdd === false || (digital && openAmount)) {
      return { type: 'navigate_pdp', productId };
    }

    if (!digital && quickAdd !== true) {
      return { type: 'navigate_pdp', productId };
    }

    const lineType = digital ? 'voucher_digital' : 'voucher_physical';
    if (lineType === 'voucher_digital' && openAmount) {
      return { type: 'open_gift_studio' };
    }

    const body: ShopAddCartLineBody = {
      productId,
      quantity: 1,
      lineType,
    };
    if (variants.length === 1) body.variantId = variants[0]!.id;
    const priceMinor = readShopProductPriceMinor(detail);
    if (priceMinor != null && openAmount) body.unitPriceMinor = priceMinor;

    return { type: 'add_line', body };
  }

  const body: ShopAddCartLineBody = {
    productId,
    quantity: 1,
    lineType: 'merchandise',
  };
  if (variants.length === 1) body.variantId = variants[0]!.id;

  return { type: 'add_line', body };
}

export function shopProductPdpHref(productId: string): string {
  return `/shop-product?id=${encodeURIComponent(productId)}`;
}

function pickDefaultVariantId(variants: ReturnType<typeof readShopProductVariants>): string | null {
  const inStock = variants.find((v) => v.inStock);
  return (inStock ?? variants[0])?.id ?? null;
}

/** Řádek objednávky — výchozí varianta místo PDP, jinak jako katalog. */
export function decideShopOrderLineAdd(
  productId: string,
  detail: ShopProductDetail
): ShopCatalogAddOutcome {
  const variants = readShopProductVariants(detail);
  const catalogOutcome = decideShopCatalogAdd(productId, detail);

  if (catalogOutcome.type === 'navigate_pdp' && variants.length > 1) {
    const variantId = pickDefaultVariantId(variants);
    if (variantId) {
      const body: ShopAddCartLineBody = {
        productId,
        quantity: 1,
        lineType: 'merchandise',
        variantId,
      };
      return { type: 'add_line', body };
    }
  }

  return catalogOutcome;
}