import { shopProductPdpHref } from '@/utils/shopCatalogAddToCart';

const PRODUCT_ASSET_PATH = /\/(?:api\/)?shop\/products\/([^/?#]+)/i;
const PRODUCT_WEB_PATH = /\/(?:eshop\/)?produkt\/([^/?#]+)/i;

export function normalizeShopProductIdRef(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  if (!trimmed.includes('/') && !trimmed.includes('?') && trimmed.length >= 4) {
    return trimmed;
  }
  const idFromQuery = trimmed.match(/[?&]id=([^&#]+)/i)?.[1];
  if (idFromQuery) {
    const id = decodeURIComponent(idFromQuery).trim();
    if (id) return id;
  }
  for (const re of [PRODUCT_WEB_PATH, PRODUCT_ASSET_PATH]) {
    const match = trimmed.match(re);
    if (match?.[1]) {
      const id = decodeURIComponent(match[1]).trim();
      if (id) return id;
    }
  }
  try {
    const path = trimmed.startsWith('http') ? new URL(trimmed).pathname : trimmed;
    const web = path.match(PRODUCT_WEB_PATH);
    if (web?.[1]) return decodeURIComponent(web[1]).trim();
  } catch {
    // ignore
  }
  return null;
}

export function parseProductIdFromAssetUrl(url: string | null | undefined): string | null {
  if (!url?.trim()) return null;
  for (const re of [PRODUCT_WEB_PATH, PRODUCT_ASSET_PATH]) {
    const match = url.trim().match(re);
    if (match?.[1]) return normalizeShopProductIdRef(decodeURIComponent(match[1]));
  }
  return null;
}

type LineProductRef = {
  productId?: string | null;
  imageUrl?: string | null;
};

export function resolveShopOrderLineProductId(line: LineProductRef): string | null {
  const direct = normalizeShopProductIdRef(line.productId);
  if (direct) return direct;
  return parseProductIdFromAssetUrl(line.imageUrl);
}

export function shopProductLinkPath(productId: string): string {
  return shopProductPdpHref(productId);
}