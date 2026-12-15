import type { ShopReviewStats } from "./types.js";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

/** Parita web `parseShopReviewStats`. */
export function parseShopReviewStats(raw: unknown): ShopReviewStats | null {
  const row = asRecord(raw);
  if (!row) return null;

  const totalReviews =
    typeof row.totalReviews === "number" && Number.isFinite(row.totalReviews)
      ? Math.max(0, row.totalReviews)
      : typeof row.reviewCount === "number" && Number.isFinite(row.reviewCount)
        ? Math.max(0, row.reviewCount)
        : null;

  const averageRating =
    typeof row.averageRating === "number" && Number.isFinite(row.averageRating)
      ? row.averageRating
      : typeof row.average === "number" && Number.isFinite(row.average)
        ? row.average
        : null;

  if (totalReviews === null || averageRating === null) return null;

  return { totalReviews, averageRating };
}

/** Parita web `shopHasVisibleReviews`. */
export function shopHasVisibleReviews(
  stats: ShopReviewStats | null | undefined,
): boolean {
  return Boolean(stats && stats.totalReviews > 0 && stats.averageRating > 0);
}