/**
 * Platební instrukce z CRM (`paymentInstructions`) — zdroj pravdy pro QR a převod na detailu.
 */

export type ShopOrderPaymentInstructionsUi = {
  variableSymbol: string;
  amountMinor: number;
  currency: string;
  accountNumber: string | null;
  iban: string | null;
  swift: string | null;
  accountName: string | null;
  message: string | null;
  paymentDeadlineAt: string | null;
  qrImageUrl: string | null;
  qrPayload: string | null;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function parseShopOrderPaymentInstructions(
  raw: unknown
): ShopOrderPaymentInstructionsUi | null {
  const row = asRecord(raw);
  if (!row) return null;

  const variableSymbol = asString(row.variableSymbol)?.trim() ?? '';
  const amountMinor = asNumber(row.amountMinor);
  const currency = asString(row.currency)?.trim() || 'CZK';
  if (!variableSymbol || amountMinor == null) return null;

  const qrRow = asRecord(row.qr);
  const qrPayload =
    asString(qrRow?.payload)?.trim() || (asString(row.qrPayload)?.trim() ?? null);
  const qrImageUrl =
    asString(row.qrImageUrl)?.trim() || asString(qrRow?.imageUrl)?.trim() || null;

  return {
    variableSymbol,
    amountMinor,
    currency,
    accountNumber: asString(row.accountNumber)?.trim() || null,
    iban: asString(row.iban)?.trim() || null,
    swift: asString(row.swift)?.trim() || null,
    accountName: asString(row.accountName)?.trim() || null,
    message: asString(row.message)?.trim() || null,
    paymentDeadlineAt: asString(row.paymentDeadlineAt)?.trim() || null,
    qrImageUrl,
    qrPayload: qrPayload || null,
  };
}

export function shopOrderHasCrmPaymentQr(
  instructions: ShopOrderPaymentInstructionsUi | null | undefined,
  allowedActions?: string[] | null
): boolean {
  if (allowedActions?.includes('pay_qr') && instructions) return true;
  return Boolean(
    instructions?.qrPayload?.trim() || instructions?.qrImageUrl?.trim()
  );
}

export function shopOrderHasTransferPaymentBlock(
  instructions: ShopOrderPaymentInstructionsUi | null | undefined
): boolean {
  if (!instructions) return false;
  return Boolean(
    instructions.accountNumber?.trim() ||
      instructions.iban?.trim() ||
      instructions.qrPayload?.trim() ||
      instructions.qrImageUrl?.trim()
  );
}

/** Parita web `showPaymentActions` (§9.3 CRM native spec). */
export function shopOrderShowPaymentActions(
  order: {
    paymentState: string;
    paymentInstructions: ShopOrderPaymentInstructionsUi | null;
  },
  canPay: boolean,
  showPayOnline: boolean
): boolean {
  return (
    order.paymentState === 'unpaid' &&
    (Boolean(order.paymentInstructions) || (canPay && showPayOnline))
  );
}