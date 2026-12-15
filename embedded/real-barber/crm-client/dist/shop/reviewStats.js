function asRecord(value) {
    if (!value || typeof value !== "object" || Array.isArray(value))
        return null;
    return value;
}
/** Parita web `parseShopReviewStats`. */
export function parseShopReviewStats(raw) {
    const row = asRecord(raw);
    if (!row)
        return null;
    const totalReviews = typeof row.totalReviews === "number" && Number.isFinite(row.totalReviews)
        ? Math.max(0, row.totalReviews)
        : typeof row.reviewCount === "number" && Number.isFinite(row.reviewCount)
            ? Math.max(0, row.reviewCount)
            : null;
    const averageRating = typeof row.averageRating === "number" && Number.isFinite(row.averageRating)
        ? row.averageRating
        : typeof row.average === "number" && Number.isFinite(row.average)
            ? row.average
            : null;
    if (totalReviews === null || averageRating === null)
        return null;
    return { totalReviews, averageRating };
}
/** Parita web `shopHasVisibleReviews`. */
export function shopHasVisibleReviews(stats) {
    return Boolean(stats && stats.totalReviews > 0 && stats.averageRating > 0);
}
