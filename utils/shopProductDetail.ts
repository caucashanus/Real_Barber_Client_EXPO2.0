import type { ShopProductDetail, ShopReviewStats } from '@real-barber/crm-client';
import { parseShopReviewStats } from '@real-barber/crm-client';

export type ShopProductVariant = {
  id: string;
  name: string;
  priceMinor: number | null;
  inStock: boolean;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const t = value.trim();
  return t.length > 0 ? t : null;
}

export function readShopProductVariants(product: ShopProductDetail): ShopProductVariant[] {
  const raw = product.variants;
  if (!Array.isArray(raw)) return [];

  const out: ShopProductVariant[] = [];
  for (const item of raw) {
    const row = asRecord(item);
    if (!row) continue;
    const id = readString(row.id);
    const name = readString(row.name) ?? readString(row.label) ?? 'Varianta';
    if (!id) continue;
    let priceMinor: number | null = null;
    if (typeof row.priceMinor === 'number' && Number.isFinite(row.priceMinor)) {
      priceMinor = row.priceMinor;
    } else if (typeof row.price === 'number' && Number.isFinite(row.price)) {
      priceMinor = Math.round(row.price * 100);
    }
    const inStock =
      row.inStock === false || row.isInStock === false || row.available === false ? false : true;
    out.push({ id, name, priceMinor, inStock });
  }
  return out;
}

export function readShopProductImageUrls(product: ShopProductDetail): string[] {
  const images = product.images;
  if (!Array.isArray(images)) {
    const single = readString(product.imageUrl);
    return single ? [single] : [];
  }
  const urls: string[] = [];
  for (const img of images) {
    if (typeof img === 'string' && img.trim()) {
      urls.push(img.trim());
      continue;
    }
    const row = asRecord(img);
    const url = row ? readString(row.url) ?? readString(row.imageUrl) : null;
    if (url) urls.push(url);
  }
  return urls;
}

export function readShopProductPriceMinor(product: ShopProductDetail): number | null {
  if (typeof product.priceMinor === 'number' && Number.isFinite(product.priceMinor)) {
    return product.priceMinor;
  }
  if (typeof product.price === 'number' && Number.isFinite(product.price)) {
    return Math.round(product.price * 100);
  }
  return null;
}

export function readShopProductDescription(product: ShopProductDetail): string {
  const d = product.description;
  return typeof d === 'string' ? d.trim() : '';
}

export function readShopProductCurrency(product: ShopProductDetail): string {
  const c = product.currency;
  return typeof c === 'string' && c.trim() ? c.trim() : 'CZK';
}

export function readShopProductReviewStats(product: ShopProductDetail): ShopReviewStats | null {
  const row = product as Record<string, unknown>;
  return parseShopReviewStats(row.reviewStats);
}