import { formatPriceMinor } from '@real-barber/domain';

import type { ShopOrderPaymentInstructionsUi } from '@/utils/shop/shopOrderPaymentInstructions';
import type { ShopOrderDetailUi } from '@/utils/shop/shopOrderDetailUi';

export type ShopOrderPaymentTransferUi = {
  variableSymbol: string;
  amountMinor: number;
  currency: string;
  accountDisplay: string;
  accountCopy: string;
  amountDisplay: string;
  amountCopy: string;
  qrPayload: string;
  qrImageUrl: string | null;
};

function fromInstructions(
  instructions: ShopOrderPaymentInstructionsUi,
  locale: string
): ShopOrderPaymentTransferUi {
  const accountDisplay =
    instructions.accountNumber?.trim() || instructions.iban?.trim() || '';
  const accountCopy = (instructions.accountNumber || instructions.iban || '').replace(
    /\s+/g,
    ''
  );
  const amountCopy = (instructions.amountMinor / 100).toFixed(2);
  return {
    variableSymbol: instructions.variableSymbol,
    amountMinor: instructions.amountMinor,
    currency: instructions.currency,
    accountDisplay,
    accountCopy,
    amountDisplay: formatPriceMinor(instructions.amountMinor, instructions.currency, locale),
    amountCopy,
    qrPayload: instructions.qrPayload?.trim() || '',
    qrImageUrl: instructions.qrImageUrl?.trim() || null,
  };
}

function legacyBankTransfer(order: ShopOrderDetailUi, locale: string): ShopOrderPaymentTransferUi | null {
  const bt = order.bankTransfer;
  if (!bt?.variableSymbol) return null;
  const amountMinor = bt.amountMinor ?? order.remainderDueMinor ?? order.totalAmountMinor;
  const currency = bt.currency || order.currency;
  return {
    variableSymbol: bt.variableSymbol,
    amountMinor,
    currency,
    accountDisplay: bt.iban?.trim() || '',
    accountCopy: (bt.iban || '').replace(/\s+/g, ''),
    amountDisplay: formatPriceMinor(amountMinor, currency, locale),
    amountCopy: (amountMinor / 100).toFixed(2),
    qrPayload: '',
    qrImageUrl: null,
  };
}

/** CRM `paymentInstructions` first; legacy `bankTransfer` jen jako přechodný fallback. */
export function resolveShopOrderPaymentUi(
  order: ShopOrderDetailUi,
  locale: string
): ShopOrderPaymentTransferUi | null {
  if (order.paymentInstructions) {
    return fromInstructions(order.paymentInstructions, locale);
  }
  return legacyBankTransfer(order, locale);
}

export function resolveOrderDisplayDueMinor(order: ShopOrderDetailUi): number {
  const pi = order.paymentInstructions;
  if (pi) return pi.amountMinor;
  if (order.remainderDueMinor > 0) return order.remainderDueMinor;
  return order.totalAmountMinor;
}