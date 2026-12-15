import { createRequestFn } from "./request.js";
import { joinApiPath } from "./paths.js";
import { createCommerceApi } from "./commerce/commerceApi.js";
import { createClientOrdersApi } from "./client/ordersApi.js";
import { createShopApi } from "./shop/shopApi.js";
/** Mobile: one CRM origin, default API prefixes. */
export function crmOriginsFromHost(origin) {
    const base = origin.replace(/\/$/, "");
    return {
        shopBaseUrl: base,
        shopPathPrefix: "api/shop",
        clientBaseUrl: base,
        clientPathPrefix: "api/client",
        commerceBaseUrl: base,
        commercePathPrefix: "api/commerce",
    };
}
export function createCrmClient(options) {
    const fetchImpl = options.fetch ?? globalThis.fetch;
    if (!fetchImpl) {
        throw new Error("createCrmClient: fetch is not available");
    }
    const requestOpts = {
        fetch: fetchImpl,
        getAccessToken: options.getAccessToken,
        onUnauthorized: options.onUnauthorized,
    };
    const shopPrefix = options.shopPathPrefix ?? "api/shop";
    const shopRequest = createRequestFn(options.shopBaseUrl, requestOpts);
    const shop = createShopApi((method, segment, body) => shopRequest(method, joinApiPath(shopPrefix, segment), body));
    const clientBase = options.clientBaseUrl ?? options.shopBaseUrl;
    const clientPrefix = options.clientPathPrefix ?? "api/client";
    const clientRequest = createRequestFn(clientBase, requestOpts);
    const clientOrders = createClientOrdersApi((method, segment, body) => clientRequest(method, joinApiPath(clientPrefix, segment), body));
    const commerceBase = options.commerceBaseUrl ?? options.shopBaseUrl;
    const commercePrefix = options.commercePathPrefix ?? "api/commerce";
    const commerceRequest = createRequestFn(commerceBase, requestOpts);
    const commerce = createCommerceApi((method, segment, body) => commerceRequest(method, joinApiPath(commercePrefix, segment), body));
    return { shop, clientOrders, commerce };
}
