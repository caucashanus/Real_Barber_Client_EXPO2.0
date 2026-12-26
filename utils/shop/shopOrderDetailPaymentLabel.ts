import type { IconName } from '@/components/Icon';
import { SHOP_ORDER_2_PAYMENT_OPTIONS } from '@/constants/shopOrder2PaymentOptions';
import type { TranslationKey } from '@/locales';
import type { ShopOrderDetailUi } from '@/utils/shop/shopOrderDetailUi';
import { shopOrderPaymentMethodForDisplay } from '@/utils/shop/shopOrderPaymentMethodForDisplay';

/** CRM tokeny mimo checkout Order 2 → copy (parita web `shopOrderPaymentMethodLabelKey`). */
const METHOD_LABEL_KEYS: Record<string, TranslationKey> = {
  manual: 'shopCheckoutPaymentMethodManual',
  card_online: 'shopOrderDetailPaymentCardOnline',
  comgate: 'shopOrderDetailPaymentCardOnline',
  cash: 'shopPaymentCash',
  card: 'shopPaymentCard',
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

/** Label + ikona pro řádek metody na detailu (parita web `shopOrderPaymentMethodDisplay`). */
export function shopOrderPaymentMethodDisplay(
  method: string | null | undefined,
  t: (key: TranslationKey) => string
): { label: string; icon: IconName } | null {
  const raw = method?.trim().toLowerCase();
  if (!raw || raw === 'combined' || raw === 'rbcoins') return null;

  const checkout = SHOP_ORDER_2_PAYMENT_OPTIONS.find((o) => o.id === raw);
  if (checkout) {
    return { label: t(checkout.labelKey), icon: checkout.icon };
  }

  const labelKey = METHOD_LABEL_KEYS[raw];
  if (!labelKey) return null;
  return { label: t(labelKey), icon: 'CreditCard' };
}

export function shopOrderDetailPaymentMethodLabel(
  order: Pick<
    ShopOrderDetailUi,
    'paymentState' | 'paymentMethod' | 'remainderPaymentMethod' | 'payment'
  >,
  t: (key: TranslationKey) => string
): string | null {
  return shopOrderPaymentMethodDisplay(shopOrderPaymentMethodForDisplay(order), t)?.label ?? null;
}