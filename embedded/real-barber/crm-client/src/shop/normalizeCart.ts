import { parseShopProductCashback } from "./cashback.js";
import type {
  ShopCart,
  ShopCartLine,
  ShopCartLineType,
  ShopCartResponse,
  ShopCheckoutPreview,
  ShopCheckoutPreviewLine,
} from "./types.js";

function readString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const t = value.trim();
  return t.length > 0 ? t : null;
}

export function readShopCartLineCategoryName(raw: unknown): string | null {
  if (!raw || typeof raw !== "object") return null;
  return readString((raw as Record<string, unknown>).categoryName);
}

function parseLineType(value: unknown): ShopCartLineType | null {
  if (
    value === "merchandise" ||
    value === "voucher_digital" ||
    value === "voucher_physical"
  ) {
    return value;
  }
  return null;
}

function parseQuantity(row: Record<string, unknown>): number {
  return typeof row.quantity === "number" && Number.isFinite(row.quantity)
    ? row.quantity
    : 1;
}

function parseLineMeta(row: Record<string, unknown>) {
  return {
    categoryName: readShopCartLineCategoryName(row),
    cashback: parseShopProductCashback(row.cashback) ?? undefined,
    quantity: parseQuantity(row),
  };
}

function normalizeLine(raw: unknown): ShopCartLine | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const id = readString(row.id);
  const productId = readString(row.productId);
  const lineType = parseLineType(row.lineType);
  if (!id || !productId || !lineType) return null;
  const meta = parseLineMeta(row);
  return {
    ...(row as ShopCartLine),
    id,
    productId,
    lineType,
    ...meta,
  };
}

function normalizeCheckoutPreviewLine(
  raw: unknown,
): ShopCheckoutPreviewLine | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const lineId = readString(row.lineId) ?? readString(row.id);
  const productId = readString(row.productId);
  const lineType = parseLineType(row.lineType);
  if (!lineId || !productId || !lineType) return null;
  const meta = parseLineMeta(row);
  return {
    ...(row as ShopCheckoutPreviewLine),
    lineId,
    productId,
    lineType,
    ...meta,
    unitPriceMinor:
      typeof row.unitPriceMinor === "number" ? row.unitPriceMinor : 0,
    lineAmountMinor:
      typeof row.lineAmountMinor === "number" ? row.lineAmountMinor : 0,
  };
}

export function normalizeShopCheckoutPreview(
  preview: ShopCheckoutPreview,
): ShopCheckoutPreview {
  const lines = (preview.lines ?? [])
    .map((line) => normalizeCheckoutPreviewLine(line))
    .filter((l): l is ShopCheckoutPreviewLine => l !== null);
  return { ...preview, lines };
}

export function normalizeShopCart(cart: ShopCart): ShopCart {
  const lines = (cart.lines ?? [])
    .map((line) => normalizeLine(line))
    .filter((l): l is ShopCartLine => l !== null);
  return { ...cart, lines };
}

export function normalizeShopCartResponse(res: ShopCartResponse): ShopCartResponse {
  if (!res.cart) return res;
  return { ...res, cart: normalizeShopCart(res.cart) };
}