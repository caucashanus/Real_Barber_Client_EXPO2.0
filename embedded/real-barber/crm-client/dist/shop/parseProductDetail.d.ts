import type { ShopProductDetailResponse, ShopProductReview, ShopProductReviewsPagination } from "./types.js";
export declare function parseShopProductDetailResponse(raw: unknown): ShopProductDetailResponse | null;
export declare function parseShopProductReviewsResponse(raw: unknown): {
    reviews: ShopProductReview[];
    reviewsPagination: ShopProductReviewsPagination | null;
};
//# sourceMappingURL=parseProductDetail.d.ts.map