import type { ClientOrderListItem } from '@real-barber/crm-client';
import {
  normalizeShopFulfillmentStatus,
  normalizeShopPaymentState,
  shopOrderDisplayStatusKey,
  type ShopOrderDisplayStatusKey,
} from '@real-barber/domain';

export function clientOrderListDisplayStatusKey(
  item: ClientOrderListItem
): ShopOrderDisplayStatusKey {
  const fulfillmentStatus = normalizeShopFulfillmentStatus(item.status);
  const paymentState = normalizeShopPaymentState(item.paymentState, {
    legacyStatus: item.status,
    legacyPaymentStatus: item.payment.status,
  });
  return shopOrderDisplayStatusKey({ fulfillmentStatus, paymentState });
}

/** Parita web `clientOrderCanPay` — platba ze seznamu jen online + unpaid + allow pay. */
export function clientOrderListItemCanPay(item: ClientOrderListItem): boolean {
  if (item.source !== 'online') return false;
  if (!item.allowedActions.includes('pay')) return false;
  const paymentState = normalizeShopPaymentState(item.paymentState, {
    legacyStatus: item.status,
    legacyPaymentStatus: item.payment.status,
  });
  return paymentState === 'unpaid';
}