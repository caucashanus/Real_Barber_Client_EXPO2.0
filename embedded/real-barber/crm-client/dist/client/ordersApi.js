import { parseCrmOrderNumberFromRow } from "./orderNumberParse.js";
function asRecord(value) {
    if (!value || typeof value !== "object" || Array.isArray(value))
        return null;
    return value;
}
function asString(value) {
    return typeof value === "string" ? value : null;
}
function asNumber(value) {
    return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function parseSource(value) {
    return value === "online" || value === "branch" ? value : null;
}
function parseSummary(raw) {
    const row = asRecord(raw) ?? {};
    return {
        label: asString(row.label)?.trim() || "",
        imageUrl: asString(row.imageUrl),
    };
}
function parsePayment(raw) {
    const row = asRecord(raw) ?? {};
    return {
        status: asString(row.status) ?? "unknown",
        method: asString(row.method),
        paidAt: asString(row.paidAt),
    };
}
function parseListItem(raw) {
    const row = asRecord(raw);
    if (!row)
        return null;
    const source = parseSource(row.source);
    const id = asString(row.id)?.trim();
    if (!source || !id)
        return null;
    const allowed = Array.isArray(row.allowedActions)
        ? row.allowedActions.filter((a) => typeof a === "string")
        : [];
    return {
        source,
        id,
        status: asString(row.status) ?? "unknown",
        paymentState: asString(row.paymentState),
        orderKind: asString(row.orderKind) ?? "",
        createdAt: asString(row.createdAt) ?? "",
        totalAmountMinor: asNumber(row.totalAmountMinor) ?? 0,
        currency: asString(row.currency) ?? "CZK",
        itemCount: asNumber(row.itemCount) ?? 0,
        summary: parseSummary(row.summary),
        payment: parsePayment(row.payment),
        allowedActions: allowed,
    };
}
export function parseClientOrdersList(data) {
    const row = asRecord(data);
    if (!row)
        return null;
    const itemsRaw = Array.isArray(row.items) ? row.items : [];
    const items = itemsRaw
        .map(parseListItem)
        .filter((item) => item !== null);
    const pag = asRecord(row.pagination) ?? {};
    return {
        items,
        pagination: {
            total: asNumber(pag.total) ?? items.length,
            limit: asNumber(pag.limit) ?? items.length,
            offset: asNumber(pag.offset) ?? 0,
        },
    };
}
function parseDetailLine(raw) {
    const row = asRecord(raw);
    if (!row)
        return null;
    const id = asString(row.id)?.trim();
    if (!id)
        return null;
    const productRow = asRecord(row.product);
    const label = asString(row.label)?.trim() ||
        asString(row.productName)?.trim() ||
        asString(row.name)?.trim() ||
        asString(productRow?.name)?.trim() ||
        "";
    const categoryName = asString(row.categoryName)?.trim() ||
        asString(productRow?.categoryName)?.trim() ||
        asString(asRecord(productRow?.category)?.name)?.trim() ||
        null;
    return {
        id,
        productId: asString(row.productId) ?? asString(productRow?.id),
        label,
        imageUrl: asString(row.imageUrl),
        categoryName,
        quantity: asNumber(row.quantity) ?? 0,
        unitAmountMinor: asNumber(row.unitAmountMinor) ?? 0,
        lineAmountMinor: asNumber(row.lineAmountMinor) ?? 0,
        lineType: asString(row.lineType) ?? "",
        fulfillmentStatus: asString(row.fulfillmentStatus) ?? "",
        voucherCode: asString(row.voucherCode),
        saleLogId: asString(row.saleLogId),
        canReview: row.canReview === true,
        reviewId: asString(row.reviewId),
    };
}
function parseBilling(raw) {
    const row = asRecord(raw);
    if (!row)
        return null;
    return {
        firstName: asString(row.firstName),
        lastName: asString(row.lastName),
        street: asString(row.street) ?? asString(row.line1),
        city: asString(row.city),
        postalCode: asString(row.postalCode) ?? asString(row.zip),
        email: asString(row.email),
        phone: asString(row.phone),
    };
}
function parseStatusHistory(raw) {
    if (!Array.isArray(raw))
        return [];
    return raw
        .map((entry) => {
        const row = asRecord(entry);
        if (!row)
            return null;
        const status = asString(row.status)?.trim();
        const at = asString(row.at) ?? asString(row.createdAt) ?? "";
        if (!status)
            return null;
        return {
            status,
            at,
            label: asString(row.label),
        };
    })
        .filter((e) => e !== null);
}
function parseBankTransfer(raw) {
    const row = asRecord(raw);
    if (!row)
        return null;
    const variableSymbol = asString(row.variableSymbol)?.trim() ?? "";
    const amountMinor = asNumber(row.amountMinor);
    if (!variableSymbol || amountMinor == null)
        return null;
    return {
        variableSymbol,
        amountMinor,
        currency: asString(row.currency) ?? "CZK",
        iban: asString(row.iban),
        message: asString(row.message),
    };
}
export function parseClientOrderDetail(data) {
    const root = asRecord(data);
    const row = asRecord(root?.order) ?? root;
    if (!row)
        return null;
    const source = parseSource(row.source);
    const id = asString(row.id)?.trim();
    if (!source || !id)
        return null;
    const linesRaw = Array.isArray(row.lines)
        ? row.lines
        : Array.isArray(row.items)
            ? row.items
            : [];
    const lines = linesRaw
        .map(parseDetailLine)
        .filter((l) => l !== null);
    const payRow = asRecord(row.payment) ?? {};
    const allowed = Array.isArray(row.allowedActions)
        ? row.allowedActions.filter((a) => typeof a === "string")
        : [];
    const billing = parseBilling(row.billing) ??
        parseBilling(row.billingAddress) ??
        parseBilling(row.customer);
    return {
        source,
        id,
        status: asString(row.status) ?? "unknown",
        paymentState: asString(row.paymentState),
        remainderDueMinor: asNumber(row.remainderDueMinor),
        remainderPaymentMethod: asString(row.remainderPaymentMethod),
        paymentDueMinor: asNumber(row.paymentDueMinor),
        paymentDeadlineAt: asString(row.paymentDeadlineAt),
        bankTransfer: parseBankTransfer(row.bankTransfer),
        orderKind: asString(row.orderKind) ?? "",
        createdAt: asString(row.createdAt) ?? "",
        updatedAt: asString(row.updatedAt) ?? undefined,
        orderNumber: parseCrmOrderNumberFromRow(row),
        totalAmountMinor: asNumber(row.totalAmountMinor) ?? 0,
        totalExVatMinor: asNumber(row.totalExVatMinor),
        shippingAmountMinor: asNumber(row.shippingAmountMinor) ?? 0,
        currency: asString(row.currency) ?? "CZK",
        fulfillmentMode: asString(row.fulfillmentMode) ?? "",
        lines,
        payment: {
            status: asString(payRow.status) ??
                asString(row.paymentState) ??
                "unknown",
            method: asString(payRow.method) ?? asString(row.remainderPaymentMethod),
            paidAt: asString(payRow.paidAt),
            provider: asString(payRow.provider),
            amountMinor: asNumber(payRow.amountMinor) ?? undefined,
            breakdown: asRecord(payRow.breakdown),
        },
        fulfillment: asRecord(row.fulfillment) ?? {},
        billing,
        statusHistory: parseStatusHistory(row.statusHistory ?? row.history),
        allowedActions: allowed,
    };
}
export function createClientOrdersApi(send) {
    return {
        async listOrders(query) {
            const params = new URLSearchParams();
            if (query?.limit != null)
                params.set("limit", String(query.limit));
            if (query?.offset != null)
                params.set("offset", String(query.offset));
            if (query?.paymentState?.trim()) {
                params.set("paymentState", query.paymentState.trim());
            }
            const qs = params.toString();
            const segment = qs ? `orders?${qs}` : "orders";
            const raw = await send("GET", segment);
            const parsed = parseClientOrdersList(raw);
            if (!parsed) {
                throw new Error("invalid_client_orders_list");
            }
            return parsed;
        },
        async getOrder(orderId, source) {
            const id = orderId.trim();
            const raw = await send("GET", `orders/${encodeURIComponent(id)}?source=${encodeURIComponent(source)}`);
            const parsed = parseClientOrderDetail(raw);
            if (!parsed) {
                throw new Error("invalid_client_order_detail");
            }
            return parsed;
        },
    };
}
