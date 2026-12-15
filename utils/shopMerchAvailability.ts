import type { ShopProductDetail } from '@real-barber/crm-client';

import type { ClientCatalogStockByWarehouse } from '@/api/products';
import { isMainCentralWarehouse, warehouseUiName } from '@/utils/catalogWarehouse';
import { getBranchContactMeta } from '@/constants/branchContacts';
import type { BranchInternalId } from '@/constants/crmBranchIds';
import { resolveBranchContactId } from '@/lib/rbicek/port/data/branchContacts';
import type { ShopProductVariant } from '@/utils/shopProductDetail';
import { findShopVariant } from '@/utils/shopVariants';

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readNonNegativeInt(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}

function readString(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim();
}

export function readShopTotalStock(product: ShopProductDetail): number {
  const row = asRecord(product);
  if (typeof row?.totalStock === 'number') return readNonNegativeInt(row.totalStock);
  const byWh = row?.stockByWarehouse;
  if (!Array.isArray(byWh)) return 0;
  let sum = 0;
  for (const entry of byWh) {
    const wh = asRecord(entry);
    sum += readNonNegativeInt(wh?.quantity ?? wh?.stock);
  }
  return sum;
}

export function readVariantStock(product: ShopProductDetail, variantId: string | null): number {
  if (!variantId) return readShopTotalStock(product);
  const row = asRecord(product);
  const stockMap = asRecord(row?.variantStock) ?? asRecord(row?.stockByVariant);
  if (stockMap && typeof stockMap[variantId] === 'number') {
    return readNonNegativeInt(stockMap[variantId]);
  }
  const variant = findShopVariant(product, variantId);
  if (variant && variant.inStock === false) return 0;
  return readShopTotalStock(product);
}

export function shopMerchCanPurchase(
  product: ShopProductDetail,
  variantId: string | null,
  variants: ShopProductVariant[]
): boolean {
  if (variants.length > 0) {
    if (!variantId) return false;
    const v = variants.find((x) => x.id === variantId);
    if (v && !v.inStock) return false;
  }
  return readVariantStock(product, variantId) > 0;
}

export function shopMerchSoldOut(
  product: ShopProductDetail,
  variantId: string | null,
  variants: ShopProductVariant[]
): boolean {
  return !shopMerchCanPurchase(product, variantId, variants);
}

export type MerchBranchRow = {
  id: string;
  name: string;
  locationShort?: string;
  address?: string;
  quantity: number;
};

export type MerchAvailability = {
  shippableQty: number;
  shippable: boolean;
  branchRows: MerchBranchRow[];
  pickupOnly: boolean;
};

function readWarehouseStockRows(raw: unknown): ClientCatalogStockByWarehouse[] {
  if (!Array.isArray(raw)) return [];
  const rows: ClientCatalogStockByWarehouse[] = [];
  for (const entry of raw) {
    const row = asRecord(entry);
    if (!row) continue;

    let wh = asRecord(row.warehouse);
    if (!wh) {
      const flatName = readString(row.warehouseName) || readString(row.name);
      if (flatName) {
        wh = {
          id: readString(row.warehouseId) || readString(row.id) || flatName,
          name: flatName,
          location: row.location ?? row.warehouseLocation,
          address: row.address ?? row.warehouseAddress,
        };
      }
    }
    if (!wh) continue;

    const id = readString(wh.id) || readString(wh.warehouseId) || readString(wh.name);
    const name = readString(wh.name) || readString(wh.warehouseName);
    if (!name) continue;
    const quantity = readNonNegativeInt(row.quantity ?? row.stock ?? row.qty);
    rows.push({
      quantity,
      warehouse: {
        id: id || name,
        name,
        location: readString(wh.location) || undefined,
        address: readString(wh.address) || undefined,
      },
    });
  }
  return rows;
}

function warehouseRowsHaveBranchStock(rows: ClientCatalogStockByWarehouse[]): boolean {
  return rows.some((r) => r.quantity > 0 && !isMainCentralWarehouse(r.warehouse.name));
}

function mergeVariantAndProductWarehouseRows(
  variantRows: ClientCatalogStockByWarehouse[],
  productRows: ClientCatalogStockByWarehouse[]
): ClientCatalogStockByWarehouse[] {
  if (variantRows.length === 0) return productRows;
  if (warehouseRowsHaveBranchStock(variantRows) || !warehouseRowsHaveBranchStock(productRows)) {
    return variantRows;
  }
  const variantCentral = variantRows.filter((r) => isMainCentralWarehouse(r.warehouse.name));
  const productBranches = productRows.filter((r) => !isMainCentralWarehouse(r.warehouse.name));
  return [...variantCentral, ...productBranches];
}

function branchDisplayName(warehouseName: string, centralWarehouseLabel: string): string {
  const contactId = resolveBranchContactId(warehouseName);
  if (contactId) {
    return getBranchContactMeta(contactId as BranchInternalId).shortLabel;
  }
  return warehouseUiName(warehouseName, centralWarehouseLabel);
}

function readLocationShort(warehouse: { location?: string; address?: string }): string | undefined {
  const loc = warehouse.location?.trim();
  if (loc) {
    const match = loc.match(/Praha\s*-?\s*\d+/i);
    if (match) return match[0].replace(/\s+/g, ' ');
  }
  const addr = warehouse.address?.trim();
  if (addr) {
    const match = addr.match(/Praha\s*-?\s*\d+/i);
    if (match) return match[0].replace(/\s+/g, ' ');
  }
  return loc || undefined;
}

/** Parita web `merchStockSource` — stockByWarehouse pro variantu z řádku košíku. */
export function merchStockSourceForCartLine(
  product: ShopProductDetail,
  variantId: string | null
): ClientCatalogStockByWarehouse[] {
  const row = asRecord(product);
  const productRows = readWarehouseStockRows(row?.stockByWarehouse ?? row?.warehouses);
  if (!variantId) return productRows;

  const variants = row?.variants;
  if (!Array.isArray(variants)) return productRows;

  let variantRows: ClientCatalogStockByWarehouse[] = [];
  for (const entry of variants) {
    const v = asRecord(entry);
    if (v?.id === variantId) {
      variantRows = readWarehouseStockRows(v.stockByWarehouse ?? v.warehouses);
      break;
    }
  }

  return mergeVariantAndProductWarehouseRows(variantRows, productRows);
}

/** Web `merchAvailability(product, selectedVariantId)`. */
export function merchAvailability(
  product: ShopProductDetail,
  variantId: string | null,
  centralWarehouseLabel: string
): MerchAvailability | null {
  const rows = merchStockSourceForCartLine(product, variantId);
  if (rows.length === 0) {
    const total = readVariantStock(product, variantId);
    if (total <= 0) return null;
    return {
      shippableQty: total,
      shippable: true,
      branchRows: [],
      pickupOnly: false,
    };
  }

  let shippableQty = 0;
  const branchRows: MerchBranchRow[] = [];

  for (const entry of rows) {
    const { warehouse, quantity } = entry;
    if (quantity <= 0) continue;
    if (isMainCentralWarehouse(warehouse.name)) {
      shippableQty += quantity;
      continue;
    }
    branchRows.push({
      id: warehouse.id,
      name: branchDisplayName(warehouse.name, centralWarehouseLabel),
      locationShort: readLocationShort(warehouse),
      address: warehouse.address?.trim() || warehouse.location?.trim() || undefined,
      quantity,
    });
  }

  branchRows.sort((a, b) => b.quantity - a.quantity);
  const shippable = shippableQty > 0;
  const pickupOnly = !shippable && branchRows.length > 0;

  return {
    shippableQty,
    shippable,
    branchRows,
    pickupOnly,
  };
}

export function merchTotalMixedStockCount(availability: MerchAvailability): number {
  const branchSum = availability.branchRows.reduce((sum, row) => sum + row.quantity, 0);
  return availability.shippableQty + branchSum;
}