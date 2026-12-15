import type { ShopOrderDisplayStatusKey } from '@real-barber/domain';

import type { TranslationKey } from '@/locales';

const STATUS_KEYS: Record<ShopOrderDisplayStatusKey, TranslationKey> = {
  pending_payment: 'shopMyOrdersStatusPendingPayment',
  ordered: 'shopMyOrdersStatusOrdered',
  preparing: 'shopMyOrdersStatusPreparing',
  ready_for_pickup: 'shopMyOrdersStatusReadyForPickup',
  fulfilled: 'shopMyOrdersStatusFulfilled',
  cancelled: 'shopMyOrdersStatusCancelled',
  expired: 'shopMyOrdersStatusExpired',
  unknown: 'shopMyOrdersStatusUnknown',
};

export function shopMyOrdersStatusTranslationKey(
  statusKey: ShopOrderDisplayStatusKey
): TranslationKey {
  return STATUS_KEYS[statusKey] ?? 'shopMyOrdersStatusUnknown';
}