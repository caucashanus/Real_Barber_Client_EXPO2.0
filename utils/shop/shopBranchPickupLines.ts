import type { MerchAvailability, MerchBranchRow } from '@/utils/shopMerchAvailability';
import {
  computeShopBranchPickupDisplaySlots,
  formatShopPickupReadyDayLabel,
} from '@/utils/shop/shopBranchPickupReady';

export type ShopBranchPickupLine = MerchBranchRow & {
  slots: ReturnType<typeof computeShopBranchPickupDisplaySlots>;
  dayLabel: string;
};

export function shopBranchPickupLinesFromAvailability(
  availability: MerchAvailability,
  locale: string,
  dayLabels: { today: string; tomorrow: string }
): ShopBranchPickupLine[] {
  const slots = computeShopBranchPickupDisplaySlots();
  const dayLabel = formatShopPickupReadyDayLabel(slots.dayKind, slots.readyAt, locale, dayLabels);

  return availability.branchRows
    .filter((row) => row.quantity > 0)
    .map((row) => ({
      ...row,
      slots,
      dayLabel,
    }))
    .sort((a, b) => b.quantity - a.quantity);
}

export function primaryShopBranchPickupLine(
  lines: ShopBranchPickupLine[]
): ShopBranchPickupLine | null {
  return lines.length > 0 ? lines[0] : null;
}