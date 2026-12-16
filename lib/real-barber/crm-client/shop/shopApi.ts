import {
  normalizeShopCartResponse,
  normalizeShopCheckoutPreview,
} from "./normalizeCart";
import { parseShopCategoriesResponse, parseShopHomeResponse } from "./parseHome";
import { normalizeShopProductListItem } from "./parseProductList";
import {
  parseShopProductDetailResponse,
  parseShopProductReviewsResponse,
} from "./parseProductDetail";
import type { ApiRequestSend } from "./requestSend";
import type {
  ShopAddCartLineBody,
  ShopCartResponse,
  ShopCheckoutOrderResponse,
  ShopCheckoutPreview,
  ShopCategoryListItem,
  ShopFulfillmentMode,
  ShopHomeData,
  ShopProductDetail,
  ShopProductDetailResponse,
  ShopProductListItem,
  ShopProductReview,
  ShopProductReviewsPagination,
  ShopShippingAddress,
} from "./types";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function createShopApi(send: ApiRequestSend) {
  return {
    async getCart(): Promise<ShopCartResponse> {
      const raw = (await send("GET", "cart")) as ShopCartResponse;
      return normalizeShopCartResponse(raw);
    },

    async addCartLine(body: ShopAddCartLineBody): Promise<ShopCartResponse> {
      const payload = {
        ...body,
        lineType: body.lineType ?? ("merchandise" as const),
      };
      const raw = (await send("POST", "cart/lines", payload)) as ShopCartResponse;
      return normalizeShopCartResponse(raw);
    },

    async patchCartLine(
      lineId: string,
      quantity: number,
    ): Promise<ShopCartResponse> {
      const raw = (await send(
        "PATCH",
        `cart/lines/${encodeURIComponent(lineId)}`,
        { quantity },
      )) as ShopCartResponse;
      return normalizeShopCartResponse(raw);
    },

    async deleteCartLine(lineId: string): Promise<ShopCartResponse> {
      const raw = (await send(
        "DELETE",
        `cart/lines/${encodeURIComponent(lineId)}`,
      )) as ShopCartResponse;
      return normalizeShopCartResponse(raw);
    },

    async checkoutPreview(body: {
      cartId: string;
      fulfillmentMode: ShopFulfillmentMode;
      shippingAddress?: ShopShippingAddress | null;
      pickupBranchId?: string | null;
    }): Promise<ShopCheckoutPreview> {
      const raw = (await send("POST", "checkout/preview", body)) as ShopCheckoutPreview;
      return normalizeShopCheckoutPreview(raw);
    },

    async createCheckoutOrder(
      body: Record<string, unknown>,
    ): Promise<ShopCheckoutOrderResponse> {
      const payload = { ...body };
      if (payload.otpChallengeToken && !payload.challengeToken) {
        payload.challengeToken = payload.otpChallengeToken;
      }
      return (await send(
        "POST",
        "checkout/orders",
        payload,
      )) as ShopCheckoutOrderResponse;
    },

    async getHome(): Promise<ShopHomeData> {
      const raw = await send("GET", "home");
      return parseShopHomeResponse(raw);
    },

    async listCategories(): Promise<ShopCategoryListItem[]> {
      const raw = await send("GET", "categories");
      return parseShopCategoriesResponse(raw);
    },

    async listProducts(query?: {
      categorySlug?: string;
      categoryId?: string;
      tag?: string;
      limit?: number;
      offset?: number;
    }): Promise<ShopProductListItem[]> {
      const params = new URLSearchParams();
      const slug = query?.categorySlug?.trim();
      const categoryId = query?.categoryId?.trim();
      const tag = query?.tag?.trim();
      if (slug) params.set("categorySlug", slug);
      if (categoryId) params.set("categoryId", categoryId);
      if (tag) params.set("tag", tag);
      if (typeof query?.limit === "number" && Number.isFinite(query.limit)) {
        params.set("limit", String(Math.max(1, Math.floor(query.limit))));
      }
      if (typeof query?.offset === "number" && Number.isFinite(query.offset)) {
        params.set("offset", String(Math.max(0, Math.floor(query.offset))));
      }
      const qs = params.toString();
      const path = qs ? `products?${qs}` : "products";
      const raw = await send("GET", path);
      const root = asRecord(raw);
      const rows = Array.isArray(root?.products)
        ? root.products
        : Array.isArray(raw)
          ? raw
          : [];
      return rows
        .map(normalizeShopProductListItem)
        .filter((p): p is ShopProductListItem => p !== null);
    },

    async getProductDetail(
      productId: string,
      reviewsLimit = 4,
    ): Promise<ShopProductDetailResponse | null> {
      const params = new URLSearchParams();
      if (reviewsLimit > 0) {
        params.set("reviewsLimit", String(Math.max(0, Math.floor(reviewsLimit))));
      }
      const qs = params.toString();
      const segment = `products/${encodeURIComponent(productId)}${qs ? `?${qs}` : ""}`;
      const raw = await send("GET", segment);
      return parseShopProductDetailResponse(raw);
    },

    async getProduct(productId: string, reviewsLimit = 0): Promise<ShopProductDetail | null> {
      const params = new URLSearchParams();
      if (reviewsLimit > 0) {
        params.set("reviewsLimit", String(Math.max(0, Math.floor(reviewsLimit))));
      }
      const qs = params.toString();
      const segment = `products/${encodeURIComponent(productId)}${qs ? `?${qs}` : ""}`;
      const raw = await send("GET", segment);
      return parseShopProductDetailResponse(raw)?.product ?? null;
    },

    async listProductReviews(
      productId: string,
      query?: { limit?: number; offset?: number },
    ): Promise<{
      reviews: ShopProductReview[];
      reviewsPagination: ShopProductReviewsPagination | null;
    }> {
      const params = new URLSearchParams();
      if (typeof query?.limit === "number" && Number.isFinite(query.limit)) {
        params.set("limit", String(Math.max(1, Math.floor(query.limit))));
      }
      if (typeof query?.offset === "number" && Number.isFinite(query.offset)) {
        params.set("offset", String(Math.max(0, Math.floor(query.offset))));
      }
      const qs = params.toString();
      const segment = `products/${encodeURIComponent(productId)}/reviews${qs ? `?${qs}` : ""}`;
      const raw = await send("GET", segment);
      return parseShopProductReviewsResponse(raw);
    },
  };
}

export type ShopApi = ReturnType<typeof createShopApi>;