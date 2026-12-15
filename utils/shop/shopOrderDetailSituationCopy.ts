import type { ShopOrderSituationId } from '@real-barber/domain';

import type { TranslationKey } from '@/locales';

const SITUATION_KEYS: Record<
  ShopOrderSituationId,
  { title: TranslationKey; lead: TranslationKey }
> = {
  pay: {
    title: 'shopOrderDetailSituationPayTitle',
    lead: 'shopOrderDetailSituationPayLead',
  },
  work: {
    title: 'shopOrderDetailSituationWorkTitle',
    lead: 'shopOrderDetailSituationWorkLead',
  },
  ready: {
    title: 'shopOrderDetailSituationReadyTitle',
    lead: 'shopOrderDetailSituationReadyLead',
  },
  done: {
    title: 'shopOrderDetailSituationDoneTitle',
    lead: 'shopOrderDetailSituationDoneLead',
  },
  cancelled: {
    title: 'shopOrderDetailSituationCancelledTitle',
    lead: 'shopOrderDetailSituationCancelledLead',
  },
  expired: {
    title: 'shopOrderDetailSituationExpiredTitle',
    lead: 'shopOrderDetailSituationExpiredLead',
  },
};

export function shopOrderDetailSituationCopy(
  situationId: ShopOrderSituationId,
  t: (key: TranslationKey) => string
): { title: string; lead: string } {
  const keys = SITUATION_KEYS[situationId];
  return { title: t(keys.title), lead: t(keys.lead) };
}