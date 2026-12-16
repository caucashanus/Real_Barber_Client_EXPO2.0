import type { ShopOrderDetailForRules } from '@real-barber/domain';

import type { ShopOrderDetailUi } from '@/utils/shop/shopOrderDetailUi';

export function shopOrderDetailToRules(order: ShopOrderDetailUi): ShopOrderDetailForRules {
  return {
    fulfillmentStatus: order.fulfillmentStatus,
    paymentState: order.paymentState,
    remainderDueMinor: order.remainderDueMinor,
    remainderPaymentMethod: order.remainderPaymentMethod,
    allowedActions: order.allowedActions,
    payment: { method: order.payment.method },
    bankTransfer: order.bankTransfer,
  };
}