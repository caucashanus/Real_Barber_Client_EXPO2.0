export type ClientOrderSource = "online" | "branch";

export type ClientOrderSummary = {
  label: string;
  imageUrl: string | null;
};

export type ClientOrderPayment = {
  status: string;
  method: string | null;
  paidAt: string | null;
};

export type ClientOrderBankTransfer = {
  variableSymbol: string;
  amountMinor: number;
  currency: string;
  iban?: string | null;
  message?: string | null;
};

export type ClientOrderListItem = {
  source: ClientOrderSource;
  id: string;
  status: string;
  paymentState?: string | null;
  orderKind: string;
  createdAt: string;
  totalAmountMinor: number;
  currency: string;
  itemCount: number;
  summary: ClientOrderSummary;
  payment: ClientOrderPayment;
  allowedActions: string[];
};

export type ClientOrdersListResponse = {
  items: ClientOrderListItem[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
};

export type ClientOrderDetailLine = {
  id: string;
  productId: string | null;
  label: string;
  imageUrl: string | null;
  categoryName?: string | null;
  quantity: number;
  unitAmountMinor: number;
  lineAmountMinor: number;
  lineType: string;
  fulfillmentStatus: string;
  voucherCode?: string | null;
  voucherPdfUrl?: string | null;
  saleLogId?: string | null;
  canReview?: boolean;
  reviewId?: string | null;
};

export type ClientOrderDetailPayment = ClientOrderPayment & {
  provider?: string | null;
  amountMinor?: number;
  breakdown?: {
    cashMinor?: number;
    cardMinor?: number;
    coinsMinor?: number;
  } | null;
};

export type ClientOrderBilling = {
  firstName?: string | null;
  lastName?: string | null;
  street?: string | null;
  city?: string | null;
  postalCode?: string | null;
  email?: string | null;
  phone?: string | null;
};

export type ClientOrderStatusHistoryEntry = {
  status: string;
  at: string;
  label?: string | null;
};

export type ClientOrderDetail = {
  source: ClientOrderSource;
  id: string;
  status: string;
  paymentState?: string | null;
  /** U `paid` — skutečná úhrada (cash/card/…), parita web `order.paymentMethod`. */
  paymentMethod?: string | null;
  remainderDueMinor?: number | null;
  remainderPaymentMethod?: string | null;
  paymentDueMinor?: number | null;
  paymentDeadlineAt?: string | null;
  bankTransfer?: ClientOrderBankTransfer | null;
  paymentInstructions?: unknown;
  orderKind: string;
  createdAt: string;
  updatedAt?: string;
  orderNumber?: number | null;
  totalAmountMinor: number;
  totalExVatMinor?: number | null;
  shippingAmountMinor: number;
  currency: string;
  fulfillmentMode: string;
  /** Osobní odběr — PIN pro vyzvednutí (jen online client API). */
  pickupPin?: string | null;
  lines: ClientOrderDetailLine[];
  payment: ClientOrderDetailPayment;
  fulfillment: Record<string, unknown>;
  billing?: ClientOrderBilling | null;
  statusHistory?: ClientOrderStatusHistoryEntry[];
  allowedActions: string[];
};

export type ClientOrdersFilter = "all" | "unpaid";