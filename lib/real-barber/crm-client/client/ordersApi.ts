import type { ApiRequestSend } from "../shop/requestSend";
import { parseCrmOrderNumberFromRow } from "./orderNumberParse";
import type {
  ClientOrderDetail,
  ClientOrderListItem,
  ClientOrderSource,
  ClientOrdersListResponse,
} from "./ordersTypes";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function parseSource(value: unknown): ClientOrderSource | null {
  return value === "online" || value === "branch" ? value : null;
}

function parseSummary(raw: unknown): ClientOrderListItem["summary"] {
  const row = asRecord(raw) ?? {};
  return {
    label: asString(row.label)?.trim() || "",
    imageUrl: asString(row.imageUrl),
  };
}

function parsePayment(raw: unknown): ClientOrderListItem["payment"] {
  const row = asRecord(raw) ?? {};
  return {
    status: asString(row.status) ?? "unknown",
    method: asString(row.method),
    paidAt: asString(row.paidAt),
  };
}

function parseListItem(raw: unknown): ClientOrderListItem | null {
  const row = asRecord(raw);
  if (!row) return null;
  const source = parseSource(row.source);
  const id = asString(row.id)?.trim();
  if (!source || !id) return null;
  const allowed = Array.isArray(row.allowedActions)
    ? row.allowedActions.filter((a): a is string => typeof a === "string")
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

export function parseClientOrdersList(data: unknown): ClientOrdersListResponse | null {
  const row = asRecord(data);
  if (!row) return null;
  const itemsRaw = Array.isArray(row.items) ? row.items : [];
  const items = itemsRaw
    .map(parseListItem)
    .filter((item): item is ClientOrderListItem => item !== null);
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

function parseDetailLine(raw: unknown): ClientOrderDetail["lines"][number] | null {
  const row = asRecord(raw);
  if (!row) return null;
  const id = asString(row.id)?.trim();
  if (!id) return null;
  const productRow = asRecord(row.product);
  const label =
    asString(row.label)?.trim() ||
    asString(row.productName)?.trim() ||
    asString(row.name)?.trim() ||
    asString(productRow?.name)?.trim() ||
    "";
  const categoryName =
    asString(row.categoryName)?.trim() ||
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
    voucherPdfUrl: asString(row.voucherPdfUrl),
    saleLogId: asString(row.saleLogId),
    canReview: row.canReview === true,
    reviewId: asString(row.reviewId),
  };
}

function parseBilling(raw: unknown): ClientOrderDetail["billing"] {
  const row = asRecord(raw);
  if (!row) return null;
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

function parseStatusHistory(raw: unknown): ClientOrderDetail["statusHistory"] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      const row = asRecord(entry);
      if (!row) return null;
      const status = asString(row.status)?.trim();
      const at = asString(row.at) ?? asString(row.createdAt) ?? "";
      if (!status) return null;
      return {
        status,
        at,
        label: asString(row.label),
      };
    })
    .filter((e): e is NonNullable<typeof e> => e !== null);
}

function parseBankTransfer(raw: unknown): ClientOrderDetail["bankTransfer"] {
  const row = asRecord(raw);
  if (!row) return null;
  const variableSymbol = asString(row.variableSymbol)?.trim() ?? "";
  const amountMinor = asNumber(row.amountMinor);
  if (!variableSymbol || amountMinor == null) return null;
  return {
    variableSymbol,
    amountMinor,
    currency: asString(row.currency) ?? "CZK",
    iban: asString(row.iban),
    message: asString(row.message),
  };
}

export function parseClientOrderDetail(data: unknown): ClientOrderDetail | null {
  const root = asRecord(data);
  const row = asRecord(root?.order) ?? root;
  if (!row) return null;
  const source = parseSource(row.source);
  const id = asString(row.id)?.trim();
  if (!source || !id) return null;
  const linesRaw = Array.isArray(row.lines)
    ? row.lines
    : Array.isArray(row.items)
      ? row.items
      : [];
  const lines = linesRaw
    .map(parseDetailLine)
    .filter((l): l is ClientOrderDetail["lines"][number] => l !== null);
  const payRow = asRecord(row.payment) ?? {};
  const allowed = Array.isArray(row.allowedActions)
    ? row.allowedActions.filter((a): a is string => typeof a === "string")
    : [];
  const billing =
    parseBilling(row.billing) ??
    parseBilling(row.billingAddress) ??
    parseBilling(row.customer);
  return {
    source,
    id,
    status: asString(row.status) ?? "unknown",
    paymentState: asString(row.paymentState),
    paymentMethod: asString(row.paymentMethod),
    remainderDueMinor: asNumber(row.remainderDueMinor),
    remainderPaymentMethod: asString(row.remainderPaymentMethod),
    paymentDueMinor: asNumber(row.paymentDueMinor),
    paymentDeadlineAt: asString(row.paymentDeadlineAt),
    bankTransfer: parseBankTransfer(row.bankTransfer),
    paymentInstructions: row.paymentInstructions,
    orderKind: asString(row.orderKind) ?? "",
    createdAt: asString(row.createdAt) ?? "",
    updatedAt: asString(row.updatedAt) ?? undefined,
    orderNumber: parseCrmOrderNumberFromRow(row),
    totalAmountMinor: asNumber(row.totalAmountMinor) ?? 0,
    totalExVatMinor: asNumber(row.totalExVatMinor),
    shippingAmountMinor: asNumber(row.shippingAmountMinor) ?? 0,
    currency: asString(row.currency) ?? "CZK",
    fulfillmentMode: asString(row.fulfillmentMode) ?? "",
    pickupPin: asString(row.pickupPin),
    lines,
    payment: {
      status:
        asString(payRow.status) ??
        asString(row.paymentState) ??
        "unknown",
      method: asString(payRow.method) ?? asString(row.remainderPaymentMethod),
      paidAt: asString(payRow.paidAt),
      provider: asString(payRow.provider),
      amountMinor: asNumber(payRow.amountMinor) ?? undefined,
      breakdown: asRecord(payRow.breakdown) as ClientOrderDetail["payment"]["breakdown"],
    },
    fulfillment: asRecord(row.fulfillment) ?? {},
    billing,
    statusHistory: parseStatusHistory(row.statusHistory ?? row.history),
    allowedActions: allowed,
  };
}

export function createClientOrdersApi(send: ApiRequestSend) {
  return {
    async listOrders(query?: {
      limit?: number;
      offset?: number;
      paymentState?: string;
    }): Promise<ClientOrdersListResponse> {
      const params = new URLSearchParams();
      if (query?.limit != null) params.set("limit", String(query.limit));
      if (query?.offset != null) params.set("offset", String(query.offset));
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

    async getOrder(
      orderId: string,
      source: ClientOrderSource,
    ): Promise<ClientOrderDetail> {
      const id = orderId.trim();
      const raw = await send(
        "GET",
        `orders/${encodeURIComponent(id)}?source=${encodeURIComponent(source)}`,
      );
      const parsed = parseClientOrderDetail(raw);
      if (!parsed) {
        throw new Error("invalid_client_order_detail");
      }
      return parsed;
    },
  };
}

export type ClientOrdersApi = ReturnType<typeof createClientOrdersApi>;