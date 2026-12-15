export type ShopCartLineType = "merchandise" | "voucher_digital" | "voucher_physical";
export type ShopFulfillmentMode = "shipping" | "pickup" | "digital_only";
export type ShopProductCashbackType = "percentage" | "fixed";
export type ShopProductCashback = {
    amountRbc: number;
    unit: "RBC";
    type: ShopProductCashbackType;
    value: number;
};
export type ShopCartLine = {
    id: string;
    productId: string;
    variantId?: string | null;
    lineType: ShopCartLineType;
    quantity: number;
    label?: string | null;
    categoryName?: string | null;
    imageUrl?: string | null;
    unitPriceMinor?: number;
    lineAmountMinor?: number;
    voucherDesignCode?: string | null;
    cashback?: ShopProductCashback | null;
};
export type ShopCart = {
    id: string;
    status: string;
    currency: string;
    lines: ShopCartLine[];
    subtotalMinor: number;
    itemCount: number;
    expiresAt?: string | null;
};
export type ShopCartResponse = {
    meta?: {
        authenticated?: boolean;
    };
    cart: ShopCart;
    lineId?: string;
};
export type ShopShippingAddress = {
    street: string;
    city: string;
    postalCode: string;
    country: string;
};
export type ShopCheckoutPreviewLine = {
    lineId: string;
    productId: string;
    variantId?: string | null;
    lineType: ShopCartLineType;
    quantity: number;
    unitPriceMinor: number;
    lineAmountMinor: number;
    label?: string | null;
    categoryName?: string | null;
    imageUrl?: string | null;
    cashback?: ShopProductCashback | null;
};
export type ShopCheckoutPreview = {
    meta?: {
        authenticated?: boolean;
    };
    lines: ShopCheckoutPreviewLine[];
    subtotalMinor: number;
    shippingAmountMinor: number;
    totalAmountMinor: number;
    currency: string;
    fulfillmentMode: ShopFulfillmentMode;
    hasMerchandise: boolean;
    hasVoucher: boolean;
    hasPhysicalVoucher?: boolean;
    shopWarehouseId?: string | null;
};
export type ShopCheckoutOrderResponse = {
    id: string;
    status: string;
    paymentState?: string;
    totalAmountMinor: number;
    remainderDueMinor?: number;
    shippingAmountMinor?: number;
    currency: string;
    orderKind?: "merchandise" | "voucher_digital" | "mixed";
    orderNumber?: number;
    paymentMethod?: "qr_bank_transfer" | string;
    accessToken: string;
    reservedUntil: string | null;
};
export type ShopAddCartLineBody = {
    productId: string;
    variantId?: string;
    quantity: number;
    lineType?: ShopCartLineType;
    unitPriceMinor?: number;
    giftWrapOptionId?: string;
    voucherDesignCode?: string;
};
export type ShopHomePoster = {
    id: string;
    title: string;
    subtitle: string | null;
    imageUrl: string | null;
    videoUrl: string | null;
    websiteUrl: string | null;
    buttonText: string | null;
    sortOrder: number;
};
export type ShopCategoryListItem = {
    id: string;
    name: string;
    slug: string;
    color: string;
    description: string | null;
    sortOrder: number;
    productCount: number;
};
export type ShopReviewStats = {
    totalReviews: number;
    averageRating: number;
};
export type ShopProductListItem = {
    id: string;
    name: string;
    price: number;
    imageUrl: string | null;
    hasVariants?: boolean;
    priceFrom?: number;
    priceTo?: number;
    reviewStats?: ShopReviewStats | null;
};
export type ShopProductReview = {
    id: string;
    rating: number;
    text: string | null;
    authorName: string | null;
    /** URL avatara autora; prázdné = placeholder v UI. */
    authorAvatarUrl: string | null;
    createdAt: string | null;
    imageUrls: string[];
};
export type ShopProductReviewsPagination = {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
};
export type ShopProductDetailResponse = {
    product: ShopProductDetail;
    reviews: ShopProductReview[];
    reviewsPagination: ShopProductReviewsPagination | null;
};
export type ShopHomeData = {
    authenticated: boolean;
    posters: ShopHomePoster[];
    categories: ShopCategoryListItem[];
    recentPurchases: ShopProductListItem[];
};
/** PDP — caller may narrow further in app/web. */
export type ShopProductDetail = {
    id: string;
    name: string;
    price?: number;
    [key: string]: unknown;
};
//# sourceMappingURL=types.d.ts.map