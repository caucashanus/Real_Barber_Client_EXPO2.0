import type { ClientOrderDetail, ClientOrderSource, ShopCartLineType } from '@real-barber/crm-client';
import {
  normalizeShopFulfillmentStatus,
  normalizeShopPaymentState,
  type ShopOrderFulfillmentStatus,
  type ShopOrderPaymentState,
} from '@real-barber/domain';

import {
  parseShopOrderFulfillmentDetail,
  type ShopOrderFulfillmentDetailUi,
} from '@/utils/shop/shopOrderFulfillmentDetail';
import {
  parseShopOrderPaymentInstructions,
  type ShopOrderPaymentInstructionsUi,
} from '@/utils/shop/shopOrderPaymentInstructions';
import { normalizeShopOrderPickupPin } from '@/utils/shop/shopOrderPickupPin';

export type ShopOrderDetailBillingUi = {
  fullName: string;
  streetLine: string;
  cityLine: string;
  email: string;
  phone: string;
};

export type ShopOrderDetailLineUi = {
  id: string;
  label: string;
  imageUrl: string | null;
  categoryName?: string | null;
  lineType: ShopCartLineType;
  quantity: number;
  lineAmountMinor: number;
  voucherCode?: string | null;
  voucherPdfUrl?: string | null;
  productId: string | null;
  fulfillmentStatus: string;
  saleLogId?: string | null;
  canReview?: boolean;
  reviewId?: string | null;
};

export type ShopOrderStatusHistoryEntryUi = {
  status: string;
  at: string;
  label?: string | null;
};

export type ShopOrderDetailBankTransfer = {
  variableSymbol: string;
  amountMinor: number;
  currency: string;
  iban?: string | null;
  message?: string | null;
};

export type ShopOrderDetailUi = {
  id: string;
  source: ClientOrderSource;
  orderNumber: number | null;
  status: string;
  fulfillmentStatus: ShopOrderFulfillmentStatus;
  paymentState: ShopOrderPaymentState;
  paymentMethod: string | null;
  remainderDueMinor: number;
  remainderPaymentMethod: string | null;
  createdAt: string;
  updatedAt: string | null;
  currency: string;
  totalAmountMinor: number;
  shippingAmountMinor: number;
  fulfillmentMode: string;
  pickupPin: string | null;
  lines: ShopOrderDetailLineUi[];
  payment: {
    method: string | null;
    paidAt: string | null;
    deadlineAt: string | null;
    breakdown?: {
      cashMinor?: number;
      cardMinor?: number;
      coinsMinor?: number;
    } | null;
  };
  billing: ShopOrderDetailBillingUi | null;
  bankTransfer: ShopOrderDetailBankTransfer | null;
  paymentInstructions: ShopOrderPaymentInstructionsUi | null;
  fulfillmentDetail: ShopOrderFulfillmentDetailUi | null;
  statusHistory: ShopOrderStatusHistoryEntryUi[];
  allowedActions: string[];
};

function inferAllowedActions(
  allowed: string[] | undefined,
  paymentState: ShopOrderPaymentState,
  remainderDueMinor: number
): string[] {
  if (allowed && allowed.length > 0) return allowed;
  if (paymentState === 'unpaid' && remainderDueMinor > 0) return ['pay', 'cancel'];
  return [];
}

function billingFromClient(
  billing: ClientOrderDetail['billing']
): ShopOrderDetailBillingUi | null {
  if (!billing) return null;
  const fullName = [billing.firstName, billing.lastName]
    .map((p) => p?.trim())
    .filter(Boolean)
    .join(' ');
  const streetLine = billing.street?.trim() ?? '';
  const cityLine = [billing.postalCode?.trim(), billing.city?.trim()].filter(Boolean).join(' ');
  const email = billing.email?.trim() ?? '';
  const phone = billing.phone?.trim() ?? '';
  if (!fullName && !streetLine && !email && !phone) return null;
  return { fullName, streetLine, cityLine, email, phone };
}

function resolveRemainderDueMinor(input: {
  paymentState: ShopOrderPaymentState;
  remainderDueMinor?: number | null;
  paymentDueMinor?: number | null;
  totalAmountMinor: number;
}): number {
  if (input.paymentState === 'paid') return 0;
  const explicit = input.remainderDueMinor ?? input.paymentDueMinor ?? null;
  if (typeof explicit === 'number' && Number.isFinite(explicit)) return explicit;
  return input.totalAmountMinor;
}

export function formatShopOrderNumberDisplay(
  orderNumber: number | null,
  orderId: string
): string {
  if (orderNumber != null && Number.isFinite(orderNumber)) {
    return String(orderNumber);
  }
  const short = orderId.trim().slice(0, 8);
  return short;
}

export function mapClientOrderToShopOrderDetail(order: ClientOrderDetail): ShopOrderDetailUi {
  const fulfillmentStatus = normalizeShopFulfillmentStatus(order.status);
  const paymentState = normalizeShopPaymentState(order.paymentState, {
    legacyStatus: order.status,
    legacyPaymentStatus: order.payment.status,
  });
  const remainderDueMinor = resolveRemainderDueMinor({
    paymentState,
    remainderDueMinor: order.remainderDueMinor,
    paymentDueMinor: order.paymentDueMinor,
    totalAmountMinor: order.totalAmountMinor,
  });

  const paymentInstructions = parseShopOrderPaymentInstructions(order.paymentInstructions);
  const fulfillmentDetail = parseShopOrderFulfillmentDetail(
    order.fulfillment,
    order.fulfillmentMode
  );
  const allowedActions = inferAllowedActions(
    order.allowedActions,
    paymentState,
    remainderDueMinor
  );
  const paymentDeadlineAt =
    paymentInstructions?.paymentDeadlineAt ??
    order.paymentDeadlineAt ??
    null;

  return {
    id: order.id,
    source: order.source,
    orderNumber: order.orderNumber ?? null,
    status: order.status,
    fulfillmentStatus,
    paymentState,
    paymentMethod: order.paymentMethod?.trim() || null,
    remainderDueMinor,
    remainderPaymentMethod: order.remainderPaymentMethod ?? null,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt ?? null,
    currency: order.currency,
    totalAmountMinor: order.totalAmountMinor,
    shippingAmountMinor: order.shippingAmountMinor,
    fulfillmentMode: order.fulfillmentMode,
    pickupPin: normalizeShopOrderPickupPin(order.pickupPin),
    lines: order.lines.map((line) => ({
      id: line.id,
      label: line.label,
      imageUrl: line.imageUrl,
      categoryName: line.categoryName ?? null,
      lineType: (line.lineType || 'merchandise') as ShopCartLineType,
      quantity: line.quantity,
      lineAmountMinor: line.lineAmountMinor,
      voucherCode: line.voucherCode,
      voucherPdfUrl: line.voucherPdfUrl ?? null,
      productId: line.productId,
      fulfillmentStatus: line.fulfillmentStatus ?? '',
      saleLogId: line.saleLogId,
      canReview: line.canReview === true,
      reviewId: line.reviewId,
    })),
    payment: {
      method: order.payment.method?.trim() || null,
      paidAt: order.payment.paidAt,
      deadlineAt: paymentDeadlineAt,
      breakdown: order.payment.breakdown ?? null,
    },
    billing: billingFromClient(order.billing),
    paymentInstructions,
    fulfillmentDetail:
      fulfillmentDetail?.pickup || fulfillmentDetail?.shipping ? fulfillmentDetail : null,
    bankTransfer: order.bankTransfer
      ? {
          variableSymbol: order.bankTransfer.variableSymbol,
          amountMinor: order.bankTransfer.amountMinor,
          currency: order.bankTransfer.currency,
          iban: order.bankTransfer.iban ?? null,
          message: order.bankTransfer.message ?? null,
        }
      : null,
    statusHistory: order.statusHistory ?? [],
    allowedActions,
  };
}