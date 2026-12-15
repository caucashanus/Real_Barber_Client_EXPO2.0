import { parseShopReviewStats } from "./reviewStats.js";
import type { ShopProductListItem } from "./types.js";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const t = value.trim();
  return t.length > 0 ? t : null;
}

/** List položka z `home.recentPurchases` nebo `GET products`. */
export function normalizeShopProductListItem(raw: unknown): ShopProductListItem | null {
  const row = asRecord(raw);
  if (!row) return null;

  const id = readString(row.id) ?? readString(row.productId);
  const name = readString(row.name);
  if (!id || !name) return null;

  const price =
    typeof row.price === "number" && Number.isFinite(row.price) ? row.price : 0;
  const priceFrom =
    typeof row.priceFrom === "number" && Number.isFinite(row.priceFrom)
      ? row.priceFrom
      : undefined;
  const priceTo =
    typeof row.priceTo === "number" && Number.isFinite(row.priceTo)
      ? row.priceTo
      : undefined;

  return {
    id,
    name,
    price,
    imageUrl: readString(row.imageUrl),
    hasVariants: row.hasVariants === true,
    priceFrom,
    priceTo,
    reviewStats: parseShopReviewStats(row.reviewStats),
  };
}