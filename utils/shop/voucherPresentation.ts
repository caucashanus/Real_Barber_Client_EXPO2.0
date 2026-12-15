import type { ShopAddCartLineBody, ShopCartLineType, ShopProductDetail } from '@real-barber/crm-client';

import { readShopFulfillmentOptions, readShopVoucherExtras } from '@/utils/shopProductUi';
import type { DesignId } from '@/utils/shop/giftStudioOptions';
import { resolveGiftStudioGiftWrapOptionId } from '@/utils/shop/giftStudioGiftWrap';
import { resolveVoucherDesignCode } from '@/utils/shop/giftStudioVoucherDesign';

export type VoucherFormChannel = 'digital' | 'physical';

export type ShopVoucherOpenAmount = {
  minMinor: number;
  maxMinor: number;
  stepMinor: number;
};

const DEFAULT_VOUCHER_OPEN_AMOUNT: ShopVoucherOpenAmount = {
  minMinor: 50_000,
  maxMinor: 2_000_000,
  stepMinor: 10_000,
};

const OPEN_AMOUNT_SEED_MINORS = [
  150_000, 200_000, 250_000, 300_000, 350_000, 400_000, 450_000, 500_000,
];

function readPricingMode(product: ShopProductDetail): string | undefined {
  const extras = readShopVoucherExtras(product);
  const mode = extras?.pricingMode;
  return typeof mode === 'string' ? mode : undefined;
}

export function hasVoucherPresentation(product: ShopProductDetail): boolean {
  return readShopFulfillmentOptions(product).length > 0 || readShopVoucherExtras(product) != null;
}

export function canChooseVoucherNominal(product: ShopProductDetail): boolean {
  if (readShopVoucherExtras(product)) return true;
  const modes = readShopFulfillmentOptions(product);
  return modes.includes('digital') || modes.includes('physical');
}

function readOpenAmount(product: ShopProductDetail): ShopVoucherOpenAmount | null {
  const extras = readShopVoucherExtras(product);
  const raw = extras?.openAmount;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const row = raw as Record<string, unknown>;
  const minMinor = typeof row.minMinor === 'number' ? row.minMinor : null;
  const maxMinor = typeof row.maxMinor === 'number' ? row.maxMinor : null;
  const stepMinor = typeof row.stepMinor === 'number' ? row.stepMinor : null;
  if (minMinor == null || maxMinor == null || stepMinor == null) return null;
  return { minMinor, maxMinor, stepMinor };
}

export function effectiveOpenAmount(product: ShopProductDetail): ShopVoucherOpenAmount {
  const fromExtras = readOpenAmount(product);
  if (fromExtras) return fromExtras;
  if (canChooseVoucherNominal(product)) return DEFAULT_VOUCHER_OPEN_AMOUNT;
  return DEFAULT_VOUCHER_OPEN_AMOUNT;
}

export function sendsNominalAsUnitPriceMinor(product: ShopProductDetail): boolean {
  const extras = readShopVoucherExtras(product);
  if (!extras) return canChooseVoucherNominal(product);
  if (readPricingMode(product) === 'open_amount') return true;
  return false;
}

export function czkToMinor(czk: number): number {
  return Math.round(czk * 100);
}

export function parseVoucherAmountCzkInput(raw: string): number | null {
  const parsed = Math.round(Number(raw.replace(/\s/g, '').replace(',', '.')));
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

function readProductPriceCzk(product: ShopProductDetail): number {
  return typeof product.price === 'number' && product.price > 0 ? product.price : 0;
}

function readVariants(product: ShopProductDetail): Record<string, unknown>[] {
  const raw = (product as Record<string, unknown>).variants;
  if (!Array.isArray(raw)) return [];
  return raw.filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v));
}

function variantPriceCzk(variant: Record<string, unknown>, productBase: number): number {
  if (typeof variant.price === 'number') return variant.price;
  return productBase;
}

function variantInStock(variant: Record<string, unknown>): boolean {
  if (variant.inStock === false) return false;
  if (typeof variant.quantity === 'number') return variant.quantity > 0;
  return true;
}

export function isFixedAmountVoucher(product: ShopProductDetail): boolean {
  return readPricingMode(product) === 'fixed';
}

export function variantIdForFixedNominal(
  product: ShopProductDetail,
  nominalMinor: number
): string | undefined {
  if (!isFixedAmountVoucher(product)) return undefined;
  const base = readProductPriceCzk(product);
  const match = readVariants(product).find((v) => {
    const id = typeof v.id === 'string' ? v.id : '';
    if (!id) return false;
    return variantInStock(v) && czkToMinor(variantPriceCzk(v, base)) === nominalMinor;
  });
  return typeof match?.id === 'string' ? match.id : undefined;
}

export function validateNominalMinor(product: ShopProductDetail, nominalMinor: number): boolean {
  if (!canChooseVoucherNominal(product)) return nominalMinor > 0;
  if (isFixedAmountVoucher(product)) {
    if (variantIdForFixedNominal(product, nominalMinor)) return true;
    const base = readProductPriceCzk(product);
    const onlyPrice =
      base > 0 && czkToMinor(base) === nominalMinor && readVariants(product).length === 0;
    return onlyPrice;
  }
  const { minMinor, maxMinor, stepMinor } = effectiveOpenAmount(product);
  if (nominalMinor < minMinor || nominalMinor > maxMinor) return false;
  return (nominalMinor - minMinor) % stepMinor === 0;
}

function presetsInOpenRange(openAmount: ShopVoucherOpenAmount): number[] {
  const { minMinor, maxMinor, stepMinor } = openAmount;
  const fromSeeds = OPEN_AMOUNT_SEED_MINORS.filter(
    (m) => m >= minMinor && m <= maxMinor && (m - minMinor) % stepMinor === 0
  );
  if (fromSeeds.length >= 4) return fromSeeds;

  const stepped: number[] = [];
  for (let m = minMinor; m <= maxMinor && stepped.length < 8; m += stepMinor) {
    stepped.push(m);
  }
  return stepped.length > 0 ? stepped : [minMinor];
}

export function amountPresetMinors(product: ShopProductDetail): number[] {
  const base = readProductPriceCzk(product);
  if (isFixedAmountVoucher(product)) {
    const fromVariants = readVariants(product)
      .filter(variantInStock)
      .map((v) => czkToMinor(variantPriceCzk(v, base)));
    if (fromVariants.length > 0) return [...new Set(fromVariants)].sort((a, b) => a - b);
    if (base > 0) return [czkToMinor(base)];
    return [];
  }

  const range = effectiveOpenAmount(product);
  const fromRange = presetsInOpenRange(range);
  const fromVariants = readVariants(product)
    .filter(variantInStock)
    .map((v) => czkToMinor(variantPriceCzk(v, base)));

  const catalog = [
    ...fromRange,
    ...fromVariants,
    base > 0 ? czkToMinor(base) : null,
  ].filter((m): m is number => m != null && m > 0);

  const inRange = catalog.filter(
    (m) =>
      m >= range.minMinor &&
      m <= range.maxMinor &&
      (m - range.minMinor) % range.stepMinor === 0
  );

  return [...new Set(inRange)].sort((a, b) => a - b);
}

export function buildVoucherCartLineBody(params: {
  product: ShopProductDetail;
  channel: VoucherFormChannel;
  nominalMinor: number;
  design?: DesignId;
  giftWrapOptionId?: string | null;
}): ShopAddCartLineBody {
  const { product, channel, nominalMinor, design = 'classic', giftWrapOptionId } = params;
  const lineType: ShopCartLineType =
    channel === 'physical' ? 'voucher_physical' : 'voucher_digital';

  const body: ShopAddCartLineBody = {
    productId: product.id,
    quantity: 1,
    lineType,
  };

  if (sendsNominalAsUnitPriceMinor(product)) {
    body.unitPriceMinor = nominalMinor;
  } else {
    const variantId = variantIdForFixedNominal(product, nominalMinor);
    if (variantId) body.variantId = variantId;
  }

  if (channel === 'digital') {
    const code = resolveVoucherDesignCode(product, design);
    if (code) body.voucherDesignCode = code;
  }

  if (channel === 'physical') {
    const wrapId =
      giftWrapOptionId ?? resolveGiftStudioGiftWrapOptionId(product, design) ?? undefined;
    if (wrapId) body.giftWrapOptionId = wrapId;
  }

  return body;
}