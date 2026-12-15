import type { ApiRequestSend } from "../shop/requestSend.js";
import type { ClientOrderDetail, ClientOrderSource, ClientOrdersListResponse } from "./ordersTypes.js";
export declare function parseClientOrdersList(data: unknown): ClientOrdersListResponse | null;
export declare function parseClientOrderDetail(data: unknown): ClientOrderDetail | null;
export declare function createClientOrdersApi(send: ApiRequestSend): {
    listOrders(query?: {
        limit?: number;
        offset?: number;
        paymentState?: string;
    }): Promise<ClientOrdersListResponse>;
    getOrder(orderId: string, source: ClientOrderSource): Promise<ClientOrderDetail>;
};
export type ClientOrdersApi = ReturnType<typeof createClientOrdersApi>;
//# sourceMappingURL=ordersApi.d.ts.map