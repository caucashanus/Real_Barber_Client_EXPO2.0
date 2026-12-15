import type { TranslationKey } from '@/locales';

const METHOD_KEYS: Record<string, TranslationKey> = {
  qr_bank_transfer: 'shopPaymentQrInstant',
  bank_transfer: 'shopPaymentQrInstant',
  card_online: 'shopOrderDetailPaymentCardOnline',
  cash_on_pickup: 'shopPaymentCash',
  card_on_pickup: 'shopPaymentCard',
  cash: 'shopPaymentCash',
  card: 'shopPaymentCard',
};

export function shopOrderDetailPaymentMethodLabel(
  method: string | null | undefined,
  t: (key: TranslationKey) => string
): string {
  const key = method?.trim().toLowerCase() ?? '';
  const translationKey = METHOD_KEYS[key];
  if (translationKey) return t(translationKey);
  return method?.trim() || '—';
}