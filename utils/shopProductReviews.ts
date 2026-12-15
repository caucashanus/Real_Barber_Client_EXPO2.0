import type {
  ShopProductReview,
  ShopProductReviewsPagination,
  ShopReviewStats,
} from '@real-barber/crm-client';

export function mergeUniqueShopProductReviews(
  existing: ShopProductReview[],
  incoming: ShopProductReview[]
): ShopProductReview[] {
  if (incoming.length === 0) return existing;
  const byId = new Map(incoming.map((r) => [r.id, r]));
  const merged = existing.map((r) => byId.get(r.id) ?? r);
  const seen = new Set(existing.map((r) => r.id));
  for (const r of incoming) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    merged.push(r);
  }
  return merged;
}

export function shopProductReviewsTotalCount(params: {
  reviewStats: ShopReviewStats | null | undefined;
  pagination: ShopProductReviewsPagination | null | undefined;
  reviewsLength: number;
}): number {
  const { reviewStats, pagination, reviewsLength } = params;
  return Math.max(reviewStats?.totalReviews ?? 0, pagination?.total ?? 0, reviewsLength);
}

export function shopProductReviewsHasMore(params: {
  reviewStats: ShopReviewStats | null | undefined;
  pagination: ShopProductReviewsPagination | null | undefined;
  reviewsLength: number;
}): boolean {
  const { pagination, reviewsLength } = params;
  const total = shopProductReviewsTotalCount(params);
  if (pagination?.hasMore === true) return true;
  return reviewsLength < total;
}