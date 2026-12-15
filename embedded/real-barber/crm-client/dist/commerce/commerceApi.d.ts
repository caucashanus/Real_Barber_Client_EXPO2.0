import type { ApiRequestSend } from "../shop/requestSend.js";
import type { CommerceOrderDetail, CommercePayResponse } from "./types.js";
export declare function createCommerceApi(send: ApiRequestSend): {
    payOrder(orderId: string): Promise<CommercePayResponse>;
    getOrder(orderId: string): Promise<CommerceOrderDetail>;
};
export type CommerceApi = ReturnType<typeof createCommerceApi>;
//# sourceMappingURL=commerceApi.d.ts.map