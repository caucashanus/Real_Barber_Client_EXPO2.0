import type { ApiRequestSend } from "../shop/requestSend.js";
import type { CommerceOrderDetail, CommercePayResponse } from "./types.js";

export function createCommerceApi(send: ApiRequestSend) {
  return {
    payOrder(orderId: string): Promise<CommercePayResponse> {
      return send(
        "POST",
        `orders/${encodeURIComponent(orderId)}/pay`,
      ) as Promise<CommercePayResponse>;
    },

    getOrder(orderId: string): Promise<CommerceOrderDetail> {
      return send(
        "GET",
        `orders/${encodeURIComponent(orderId)}`,
      ) as Promise<CommerceOrderDetail>;
    },
  };
}

export type CommerceApi = ReturnType<typeof createCommerceApi>;