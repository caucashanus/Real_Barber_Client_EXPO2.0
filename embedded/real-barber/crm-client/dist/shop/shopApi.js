import { normalizeShopCartResponse, normalizeShopCheckoutPreview, } from "./normalizeCart.js";
import { parseShopCategoriesResponse, parseShopHomeResponse } from "./parseHome.js";
function asRecord(value) {
    if (!value || typeof value !== "object" || Array.isArray(value))
        return null;
    return value;
}
export function createShopApi(send) {
    return {
        async getCart() {
            const raw = (await send("GET", "cart"));
            return normalizeShopCartResponse(raw);
        },
        async addCartLine(body) {
            const payload = {
                ...body,
                lineType: body.lineType ?? "merchandise",
            };
            const raw = (await send("POST", "cart/lines", payload));
            return normalizeShopCartResponse(raw);
        },
        async patchCartLine(lineId, quantity) {
            const raw = (await send("PATCH", `cart/lines/${encodeURIComponent(lineId)}`, { quantity }));
            return normalizeShopCartResponse(raw);
        },
        async deleteCartLine(lineId) {
            const raw = (await send("DELETE", `cart/lines/${encodeURIComponent(lineId)}`));
            return normalizeShopCartResponse(raw);
        },
        async checkoutPreview(body) {
            const raw = (await send("POST", "checkout/preview", body));
            return normalizeShopCheckoutPreview(raw);
        },
        async createCheckoutOrder(body) {
            const payload = { ...body };
            if (payload.otpChallengeToken && !payload.challengeToken) {
                payload.challengeToken = payload.otpChallengeToken;
            }
            return (await send("POST", "checkout/orders", payload));
        },
        async getHome() {
            const raw = await send("GET", "home");
            return parseShopHomeResponse(raw);
        },
        async listCategories() {
            const raw = await send("GET", "categories");
            return parseShopCategoriesResponse(raw);
        },
        async listProducts(query) {
            const params = new URLSearchParams();
            const slug = query?.categorySlug?.trim();
            const categoryId = query?.categoryId?.trim();
            const tag = query?.tag?.trim();
            if (slug)
                params.set("categorySlug", slug);
            if (categoryId)
                params.set("categoryId", categoryId);
            if (tag)
                params.set("tag", tag);
            if (typeof query?.limit === "number" && Number.isFinite(query.limit)) {
                params.set("limit", String(Math.max(1, Math.floor(query.limit))));
            }
            if (typeof query?.offset === "number" && Number.isFinite(query.offset)) {
                params.set("offset", String(Math.max(0, Math.floor(query.offset))));
            }
            const qs = params.toString();
            const path = qs ? `products?${qs}` : "products";
            const row = asRecord(raw);
            const product = asRecord(row?.product);
            if (!product || typeof product.id !== "string")
                return null;
            return product;
        },
    };
}
