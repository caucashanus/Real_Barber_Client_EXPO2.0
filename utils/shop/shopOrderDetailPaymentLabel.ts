import type { TranslationKey } from '@/locales';

/** CRM / checkout method keys → copy (parita web `shopOrderPaymentMethodLabel`). */
const METHOD_KEYS: Record<string, TranslationKey> = {
  manual: 'shopCheckoutPaymentMethodManual',
  qr_bank_transfer: 'shopPaymentQrInstant',
  cash_on_pickup: 'shopPaymentCash',
  card_on_pickup: 'shopPaymentCard',
  card_online: 'shopOrderDetailPaymentCardOnline',
  comgate: 'shopOrderDetailPaymentCardOnline',
  cash: 'shopPaymentCash',
  card: 'shopPaymentCard',
  bank_transfer: 'shopCheckoutPaymentMethodManual',
};

/** `remainderPaymentMethod ?? payment.method`, trim + lowercase. */
export function resolveShopOrderDisplayPaymentMethod(
  remainderPaymentMethod: string | null | undefined,
  paymentMethod: string | null | undefined
): string | null {
  const remainder = remainderPaymentMethod?.trim();
  const method = paymentMethod?.trim();
  const raw = remainder || method || '';
  return raw ? raw.toLowerCase() : null;
}

export function shopOrderDetailPaymentMethodLabel(
  remainderPaymentMethod: string | null | undefined,
  paymentMethod: string | null | undefined,
  t: (key: TranslationKey) => string
): string {
  const key = resolveShopOrderDisplayPaymentMethod(remainderPaymentMethod, paymentMethod);
  if (!key) return '—';
  const translationKey = METHOD_KEYS[key];
  if (translationKey) return t(translationKey);
  return '—';
}