export function createCommerceApi(send) {
    return {
        payOrder(orderId) {
            return send("POST", `orders/${encodeURIComponent(orderId)}/pay`);
        },
        getOrder(orderId) {
            return send("GET", `orders/${encodeURIComponent(orderId)}`);
        },
    };
}
