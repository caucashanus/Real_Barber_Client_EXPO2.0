import type { ClientCatalogStockByWarehouse } from '@/api/products';
import type { BranchInternalId } from '@/constants/crmBranchIds';
import { isMainCentralWarehouse } from '@/utils/catalogWarehouse';
import { resolveBranchInternalKey } from '@/utils/shop/resolveBranchInternalKey';

export type BranchWarehouseStockRow = {
  warehouseId: BranchInternalId;
  quantity: number;
};

/** Parita web `branchWarehouseDrawerRows` — sklad z PDP, klíč = interní pobočka (kacerov). */
export function branchWarehouseDrawerRows(
  stockByWarehouse: ClientCatalogStockByWarehouse[]
): BranchWarehouseStockRow[] {
  const rows: BranchWarehouseStockRow[] = [];
  for (const entry of stockByWarehouse) {
    const name = entry.warehouse.name?.trim() ?? '';
    if (!name || isMainCentralWarehouse(name)) continue;
    const quantity = Math.max(0, Math.floor(entry.quantity));
    if (quantity <= 0) continue;
    const warehouseId = resolveBranchInternalKey({ name });
    if (!warehouseId) continue;
    rows.push({ warehouseId, quantity });
  }
  return rows;
}

export function branchStockQuantityAtInternalKey(
  rows: BranchWarehouseStockRow[],
  internalKey: BranchInternalId
): number {
  return rows.find((r) => r.warehouseId === internalKey)?.quantity ?? 0;
}