export type CrmServiceRoots = {
    /** Shop BFF or CRM — e.g. https://crm.xrb.cz or https://site/api/crm/shop */
    shopBaseUrl: string;
    /** Default `api/shop`; web BFF uses `""` */
    shopPathPrefix?: string;
    clientBaseUrl?: string;
    clientPathPrefix?: string;
    commerceBaseUrl?: string;
    commercePathPrefix?: string;
};
export type CreateCrmClientOptions = CrmServiceRoots & {
    getAccessToken: () => string | null | Promise<string | null>;
    fetch?: typeof fetch;
    onUnauthorized?: () => void;
};
export type CrmClient = ReturnType<typeof createCrmClient>;
/** Mobile: one CRM origin, default API prefixes. */
export declare function crmOriginsFromHost(origin: string): CrmServiceRoots;
export declare function createCrmClient(options: CreateCrmClientOptions): {
    shop: {
        getCart(): Promise<import("./index.js").ShopCartResponse>;
        addCartLine(body: import("./index.js").ShopAddCartLineBody): Promise<import("./index.js").ShopCartResponse>;
        patchCartLine(lineId: string, quantity: number): Promise<import("./index.js").ShopCartResponse>;
        deleteCartLine(lineId: string): Promise<import("./index.js").ShopCartResponse>;
        checkoutPreview(body: {
            cartId: string;
            fulfillmentMode: import("./index.js").ShopFulfillmentMode;
            shippingAddress?: import("./index.js").ShopShippingAddress | null;
            pickupBranchId?: string | null;
        }): Promise<import("./index.js").ShopCheckoutPreview>;
        createCheckoutOrder(body: Record<string, unknown>): Promise<import("./index.js").ShopCheckoutOrderResponse>;
        getHome(): Promise<import("./index.js").ShopHomeData>;
        listCategories(): Promise<import("./index.js").ShopCategoryListItem[]>;
        listProducts(query?: {
            categorySlug?: string;
            categoryId?: string;
            tag?: string;
            limit?: number;
            offset?: number;
        }): Promise<import("./index.js").ShopProductListItem[]>;
    };
    clientOrders: {
        listOrders(query?: {
            limit?: number;
            offset?: number;
            paymentState?: string;
        }): Promise<import("./index.js").ClientOrdersListResponse>;
        getOrder(orderId: string, source: import("./index.js").ClientOrderSource): Promise<import("./index.js").ClientOrderDetail>;
    };
    commerce: {
        payOrder(orderId: string): Promise<import("./index.js").CommercePayResponse>;
        getOrder(orderId: string): Promise<import("./index.js").CommerceOrderDetail>;
    };
};
//# sourceMappingURL=createCrmClient.d.ts.map