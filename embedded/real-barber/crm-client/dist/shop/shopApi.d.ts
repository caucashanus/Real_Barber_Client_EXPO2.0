import type { ApiRequestSend } from "./requestSend.js";
import type { ShopAddCartLineBody, ShopCartResponse, ShopCheckoutOrderResponse, ShopCheckoutPreview, ShopCategoryListItem, ShopFulfillmentMode, ShopHomeData, ShopProductListItem, ShopShippingAddress } from "./types.js";
export declare function createShopApi(send: ApiRequestSend): {
    getCart(): Promise<ShopCartResponse>;
    addCartLine(body: ShopAddCartLineBody): Promise<ShopCartResponse>;
    patchCartLine(lineId: string, quantity: number): Promise<ShopCartResponse>;
    deleteCartLine(lineId: string): Promise<ShopCartResponse>;
    checkoutPreview(body: {
        cartId: string;
        fulfillmentMode: ShopFulfillmentMode;
        shippingAddress?: ShopShippingAddress | null;
        pickupBranchId?: string | null;
    }): Promise<ShopCheckoutPreview>;
    createCheckoutOrder(body: Record<string, unknown>): Promise<ShopCheckoutOrderResponse>;
    getHome(): Promise<ShopHomeData>;
    listCategories(): Promise<ShopCategoryListItem[]>;
    listProducts(query?: {
        categorySlug?: string;
        categoryId?: string;
        tag?: string;
        limit?: number;
        offset?: number;
    }): Promise<ShopProductListItem[]>;
};
export type ShopApi = ReturnType<typeof createShopApi>;
//# sourceMappingURL=shopApi.d.ts.map