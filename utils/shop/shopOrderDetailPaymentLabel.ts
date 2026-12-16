import type { TranslationKey } from '@/locales';
import type { ShopOrderDetailUi } from '@/utils/shop/shopOrderDetailUi';
import { shopOrderPaymentMethodForDisplay } from '@/utils/shop/shopOrderPaymentMethodForDisplay';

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
  rbcoins: 'paymentMethodRbc',
  bank_transfer: 'shopCheckoutPaymentMethodManual',
};

/** `remainderPaymentMethod ?? payment.method`, trim + lowercase (nezaplacené / legacy). */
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
  order: Pick<
    ShopOrderDetailUi,
    'paymentState' | 'paymentMethod' | 'remainderPaymentMethod' | 'payment'
  >,
  t: (key: TranslationKey) => string
): string | null {
  const raw = shopOrderPaymentMethodForDisplay(order);
  if (!raw?.trim()) return null;
  const key = raw.trim().toLowerCase();
  const translationKey = METHOD_KEYS[key];
  if (translationKey) return t(translationKey);
  return null;
}