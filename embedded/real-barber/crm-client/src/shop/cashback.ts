import type { ShopProductCashback, ShopProductCashbackType } from "./types.js";

function readPositiveInt(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const n = Math.round(value);
  return n > 0 ? n : null;
}

function readCashbackType(value: unknown): ShopProductCashbackType | null {
  if (value === "percentage" || value === "fixed") return value;
  return null;
}

export function parseShopProductCashback(
  raw: unknown,
): ShopProductCashback | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const amountRbc = readPositiveInt(row.amountRbc);
  const type = readCashbackType(row.type);
  const value =
    typeof row.value === "number" && Number.isFinite(row.value)
      ? row.value
      : null;
  const unit = row.unit === "RBC" ? "RBC" : null;
  if (amountRbc == null || type == null || value == null || !unit) return null;
  return { amountRbc, unit, type, value };
}