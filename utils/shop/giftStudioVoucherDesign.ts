import type { ShopProductDetail } from '@real-barber/crm-client';

import { readShopVoucherExtras } from '@/utils/shopProductUi';
import type { DesignId } from '@/utils/shop/giftStudioOptions';

export const GIFT_STUDIO_DESIGN_CODE: Record<DesignId, string> = {
  classic: 'classic',
  christmas: 'christmas',
  birthday: 'birthday',
};

const GIFT_STUDIO_DESIGN_IDS = Object.keys(GIFT_STUDIO_DESIGN_CODE) as DesignId[];

export function giftStudioDesignCode(design: DesignId): string {
  return GIFT_STUDIO_DESIGN_CODE[design];
}

type DesignCatalogEntry = { code?: string };

function digitalPdfDesignCatalog(product: ShopProductDetail): DesignCatalogEntry[] | undefined {
  const extras = readShopVoucherExtras(product);
  const raw = extras?.digitalPdfDesigns;
  if (!Array.isArray(raw)) return undefined;
  return raw as DesignCatalogEntry[];
}

export function resolveVoucherDesignCode(
  product: ShopProductDetail,
  design: DesignId
): string | undefined {
  const uiCode = giftStudioDesignCode(design);
  const catalog = digitalPdfDesignCatalog(product);
  if (!catalog?.length) return uiCode;

  const match = catalog.find((d) => d.code?.toLowerCase() === uiCode.toLowerCase());
  if (match?.code) return match.code;
  return uiCode;
}

export function isVoucherDesignCodeAllowed(product: ShopProductDetail, design: DesignId): boolean {
  return resolveVoucherDesignCode(product, design) !== undefined;
}

export function giftStudioSelectableDesignIds(product: ShopProductDetail | null): DesignId[] {
  const catalog = product ? digitalPdfDesignCatalog(product) : undefined;
  if (!catalog?.length) return [...GIFT_STUDIO_DESIGN_IDS];

  const fromCatalog = GIFT_STUDIO_DESIGN_IDS.filter((id) =>
    catalog.some((d) => d.code?.toLowerCase() === giftStudioDesignCode(id).toLowerCase())
  );
  if (fromCatalog.length > 0) return fromCatalog;
  return [...GIFT_STUDIO_DESIGN_IDS];
}