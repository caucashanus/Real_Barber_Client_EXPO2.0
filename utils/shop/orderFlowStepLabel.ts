import type { OrderFlowStepId, OrderFlowStepState } from '@real-barber/domain';

import type { TranslationKey } from '@/locales';

export function orderFlowStepLabel(
  id: OrderFlowStepId,
  state: OrderFlowStepState,
  t: (key: TranslationKey) => string
): string {
  if (id === 'cancelled' || id === 'expired') {
    return t(
      id === 'cancelled'
        ? 'shopOrderDetailSituationCancelledTitle'
        : 'shopOrderDetailSituationExpiredTitle'
    );
  }
  if (id === 'payment') {
    if (state === 'done') return t('shopOrderDetailFlowPaymentDone');
    if (state === 'current') return t('shopOrderDetailFlowPaymentPending');
    return t('shopOrderDetailFlowPayment');
  }
  if (id === 'ordered') return t('shopOrderDetailFlowOrdered');
  if (id === 'ready') return t('shopOrderDetailFlowReady');
  return t('shopOrderDetailFlowCompleted');
}