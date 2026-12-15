import { formatPriceMinor } from '@real-barber/domain';
import type { ShopProductDetail } from '@real-barber/crm-client';

import {
  MAX_AMOUNT,
  MIN_AMOUNT,
  PRESET_AMOUNTS,
} from '@/utils/shop/giftStudioOptions';
import {
  czkToMinor,
  effectiveOpenAmount,
  isFixedAmountVoucher,
  parseVoucherAmountCzkInput,
  validateNominalMinor,
} from '@/utils/shop/voucherPresentation';

export function giftStudioAmountLimits(product: ShopProductDetail | null): {
  minMinor: number;
  maxMinor: number;
  stepMinor: number;
} {
  const stepMinor = product ? effectiveOpenAmount(product).stepMinor : czkToMinor(100);
  let minMinor = product ? effectiveOpenAmount(product).minMinor : czkToMinor(MIN_AMOUNT);
  let maxMinor = product ? effectiveOpenAmount(product).maxMinor : czkToMinor(MAX_AMOUNT);
  minMinor = Math.max(minMinor, czkToMinor(MIN_AMOUNT));
  maxMinor = Math.min(maxMinor, czkToMinor(MAX_AMOUNT));
  return { minMinor, maxMinor, stepMinor };
}

export function giftStudioPresetAmountsCzk(product: ShopProductDetail | null): number[] {
  const { minMinor, maxMinor } = giftStudioAmountLimits(product);
  const minCzk = Math.round(minMinor / 100);
  const maxCzk = Math.round(maxMinor / 100);
  return PRESET_AMOUNTS.filter((a) => a >= minCzk && a <= maxCzk);
}

export function giftStudioDefaultPresetCzk(presets: number[]): number {
  if (presets.includes(2000)) return 2000;
  const mid = presets[Math.floor(presets.length / 2)];
  return mid ?? presets[0] ?? 2000;
}

export function giftStudioOpenAmountBounds(product: ShopProductDetail | null): {
  minCzk: number;
  maxCzk: number;
  stepCzk: number;
} {
  const { minMinor, maxMinor, stepMinor } = giftStudioAmountLimits(product);
  return {
    minCzk: Math.round(minMinor / 100),
    maxCzk: Math.round(maxMinor / 100),
    stepCzk: Math.max(1, Math.round(stepMinor / 100)),
  };
}

export function giftStudioNominalMinorValid(
  product: ShopProductDetail | null,
  nominalMinor: number
): boolean {
  if (!product) return false;
  if (isFixedAmountVoucher(product)) return validateNominalMinor(product, nominalMinor);
  const { minMinor, maxMinor, stepMinor } = giftStudioAmountLimits(product);
  if (nominalMinor < minMinor || nominalMinor > maxMinor) return false;
  return (nominalMinor - minMinor) % stepMinor === 0;
}

export function giftStudioValidateCustomAmountCzk(
  raw: string,
  product: ShopProductDetail | null
): string | null {
  if (raw.trim() === '') return 'Zadejte částku.';
  const czk = parseVoucherAmountCzkInput(raw);
  if (czk === null) return 'Zadejte celé číslo.';
  if (!Number.isInteger(czk)) return 'Zadejte celé číslo.';

  if (product && isFixedAmountVoucher(product)) {
    const minor = czkToMinor(czk);
    if (validateNominalMinor(product, minor)) return null;
    return 'Vyberte částku z nabídky přednastavených hodnot.';
  }

  const minor = czkToMinor(czk);
  if (product && giftStudioNominalMinorValid(product, minor)) return null;
  if (!product) return 'Zadejte částku.';

  const { minMinor, maxMinor, stepMinor } = giftStudioAmountLimits(product);
  const locale = 'cs-CZ';
  if (minor < minMinor || minor > maxMinor) {
    return `Povolený rozsah je ${formatPriceMinor(minMinor, 'CZK', locale)} až ${formatPriceMinor(maxMinor, 'CZK', locale)}.`;
  }
  return `Částka musí být v krocích po ${formatPriceMinor(stepMinor, 'CZK', locale)}.`;
}