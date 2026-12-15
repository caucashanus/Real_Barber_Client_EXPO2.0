import { parseShopReviewStats } from "./reviewStats.js";
import type {
  ShopProductDetail,
  ShopProductDetailResponse,
  ShopProductReview,
  ShopProductReviewsPagination,
} from "./types.js";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const t = value.trim();
  return t.length > 0 ? t : null;
}

function normalizeReview(raw: unknown): ShopProductReview | null {
  const row = asRecord(raw);
  if (!row) return null;
  const id = readString(row.id);
  const rating = typeof row.rating === "number" && Number.isFinite(row.rating) ? row.rating : null;
  if (!id || rating === null) return null;

  const imageUrls: string[] = [];
  const pushImageUrl = (img: unknown) => {
    const url = typeof img === "string" ? img.trim() : readString(asRecord(img)?.url);
    if (url) imageUrls.push(url);
  };
  if (Array.isArray(row.imageUrls)) {
    for (const img of row.imageUrls) pushImageUrl(img);
  }
  if (imageUrls.length === 0 && Array.isArray(row.images)) {
    for (const img of row.images) pushImageUrl(img);
  }

  const authorRecord = asRecord(row.author);
  const clientRecord = asRecord(row.client);

  return {
    id,
    rating: Math.min(5, Math.max(1, rating)),
    text: readString(row.text) ?? readString(row.reviewText),
    authorName:
      readString(row.authorName) ??
      readString(row.clientName) ??
      readString(authorRecord?.name),
    authorAvatarUrl:
      readString(row.authorAvatarUrl) ??
      readString(authorRecord?.avatarUrl) ??
      readString(row.clientAvatarUrl) ??
      readString(clientRecord?.avatarUrl),
    createdAt: readString(row.createdAt) ?? readString(row.date),
    imageUrls,
  };
}

function normalizeReviewsPagination(raw: unknown): ShopProductReviewsPagination | null {
  const row = asRecord(raw);
  if (!row) return null;
  const total =
    typeof row.total === "number" && Number.isFinite(row.total) ? row.total : 0;
  const limit =
    typeof row.limit === "number" && Number.isFinite(row.limit) ? row.limit : 0;
  const offset =
    typeof row.offset === "number" && Number.isFinite(row.offset) ? row.offset : 0;
  const hasMore = row.hasMore === true || row.hasMore === false ? row.hasMore : offset + limit < total;
  return { total, limit, offset, hasMore };
}

export function parseShopProductDetailResponse(raw: unknown): ShopProductDetailResponse | null {
  const root = asRecord(raw);
  if (!root) return null;

  const productRow = asRecord(root.product) ?? root;
  const productId = readString(productRow.id);
  const productName = readString(productRow.name);
  if (!productId || !productName) return null;

  const product = productRow as ShopProductDetail;
  if (!product.reviewStats) {
    const stats = parseShopReviewStats(productRow.reviewStats);
    if (stats) (product as { reviewStats?: unknown }).reviewStats = stats;
  }

  const reviews = Array.isArray(root.reviews)
    ? root.reviews
        .map(normalizeReview)
        .filter((r): r is ShopProductReview => r !== null)
    : [];

  const reviewsPagination =
    normalizeReviewsPagination(root.reviewsPagination) ??
    normalizeReviewsPagination(asRecord(root.pagination));

  return {
    product,
    reviews,
    reviewsPagination,
  };
}

export function parseShopProductReviewsResponse(raw: unknown): {
  reviews: ShopProductReview[];
  reviewsPagination: ShopProductReviewsPagination | null;
} {
  const root = asRecord(raw);
  if (!root) return { reviews: [], reviewsPagination: null };

  const reviews = Array.isArray(root.reviews)
    ? root.reviews
        .map(normalizeReview)
        .filter((r): r is ShopProductReview => r !== null)
    : [];

  const reviewsPagination =
    normalizeReviewsPagination(root.reviewsPagination) ??
    normalizeReviewsPagination(asRecord(root.pagination));

  return { reviews, reviewsPagination };
}