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
  });
  return shopOrderDisplayStatusKey({ fulfillmentStatus, paymentState });
}

/** Seznam Moje nákupy — ready nahoře, pak unpaid, zbytek v pořadí z API (stabilní). Parita web §10.4.1. */
export function sortClientOrdersForMyOrdersList(
  items: ClientOrderListItem[]
): ClientOrderListItem[] {
  const priority = (item: ClientOrderListItem): 0 | 1 | 2 => {
    const fulfillment = normalizeShopFulfillmentStatus(item.status);
    if (fulfillment === 'ready_for_pickup') return 0;
    const paymentState = normalizeShopPaymentState(item.paymentState, {
      legacyStatus: item.status,
      legacyPaymentStatus: item.payment.status,
    });
    if (
      paymentState === 'unpaid' &&
      fulfillment !== 'cancelled' &&
      fulfillment !== 'expired' &&
      fulfillment !== 'fulfilled'
    ) {
      return 1;
    }
    return 2;
  };

  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const pa = priority(a.item);
      const pb = priority(b.item);
      if (pa !== pb) return pa - pb;
      return a.index - b.index;
    })
    .map(({ item }) => item);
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