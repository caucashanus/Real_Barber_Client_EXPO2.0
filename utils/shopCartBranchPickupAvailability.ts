import type { ShopCart, ShopCartLine } from '@real-barber/crm-client';
import type { ShopProductDetail } from '@real-barber/crm-client';

import type { BranchInternalId } from '@/constants/crmBranchIds';
import { ALL_BRANCH_INTERNAL_IDS } from '@/constants/branchContacts';
import {
  branchStockQuantityAtInternalKey,
  branchWarehouseDrawerRows,
} from '@/utils/shop/branchWarehouseDrawerRows';
import { resolveBranchInternalKey } from '@/utils/shop/resolveBranchInternalKey';
import { merchStockSourceForCartLine } from '@/utils/shopMerchAvailability';

export type BranchPickupFulfillment = {
  fulfillable: boolean;
  stockQty: number;
};

export type PublicPickupBranchRef = {
  id: string;
  name: string;
};

/** Parita web `cartLineNeedsBranchStock`. */
export function cartLineNeedsBranchStock(line: ShopCartLine): boolean {
  return line.lineType === 'merchandise' || line.lineType === 'voucher_physical';
}

function cartLinesNeedingBranchStock(cart: ShopCart | null | undefined): ShopCartLine[] {
  return (cart?.lines ?? []).filter(cartLineNeedsBranchStock);
}

function cartFulfillableAtInternalKey(
  lines: ShopCartLine[],
  productById: Record<string, ShopProductDetail>,
  internalKey: BranchInternalId
): { fulfillable: boolean; stockQty: number } {
  if (lines.length === 0) {
    return { fulfillable: true, stockQty: 0 };
  }

  let fulfillable = true;
  let stockQty = Number.POSITIVE_INFINITY;

  for (const line of lines) {
    const product = productById[line.productId];
    if (!product) {
      return { fulfillable: false, stockQty: 0 };
    }
    const stockRows = branchWarehouseDrawerRows(
      merchStockSourceForCartLine(product, line.variantId ?? null)
    );
    const atBranch = branchStockQuantityAtInternalKey(stockRows, internalKey);
    stockQty = Math.min(stockQty, atBranch);
    if (atBranch < line.quantity) {
      fulfillable = false;
    }
  }

  return {
    fulfillable,
    stockQty: Number.isFinite(stockQty) ? stockQty : 0,
  };
}

const UNFULFILLED_BY_INTERNAL = Object.fromEntries(
  ALL_BRANCH_INTERNAL_IDS.map((id) => [id, { fulfillable: false, stockQty: 0 }])
) as Record<BranchInternalId, BranchPickupFulfillment>;

/** Výchozí mapa před načtením — žádná pobočka „K dispozici“. */
export const BRANCH_PICKUP_FULFILLMENT_PENDING = UNFULFILLED_BY_INTERNAL;

/** Web `cartBranchPickupAvailability` — celý košík splnitelný na pobočce. */
export function computeCartBranchPickupFulfillment(
  cart: ShopCart | null | undefined,
  productById: Record<string, ShopProductDetail>,
  publicBranches: PublicPickupBranchRef[]
): Record<BranchInternalId, BranchPickupFulfillment> {
  const result = { ...UNFULFILLED_BY_INTERNAL };
  const lines = cartLinesNeedingBranchStock(cart);

  if (lines.length === 0) {
    for (const id of ALL_BRANCH_INTERNAL_IDS) {
      result[id] = { fulfillable: true, stockQty: 0 };
    }
    return result;
  }

  const seen = new Set<BranchInternalId>();
  for (const branch of publicBranches) {
    const internalKey = resolveBranchInternalKey(branch);
    if (!internalKey || seen.has(internalKey)) continue;
    seen.add(internalKey);
    result[internalKey] = cartFulfillableAtInternalKey(lines, productById, internalKey);
  }

  return result;
}