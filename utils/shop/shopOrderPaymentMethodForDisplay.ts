import type { ShopOrderDetailUi } from '@/utils/shop/shopOrderDetailUi';

export type ShopOrderPaymentBreakdown = {
  cashMinor?: number;
  cardMinor?: number;
  coinsMinor?: number;
};

/** Odvození CRM `paymentMethod` z `payment.breakdown` (haléře). */
export function shopOrderPaymentMethodFromBreakdown(
  breakdown: ShopOrderPaymentBreakdown | null | undefined
): string | null {
  if (!breakdown) return null;
  const cash = breakdown.cashMinor ?? 0;
  const card = breakdown.cardMinor ?? 0;
  const coins = breakdown.coinsMinor ?? 0;
  const kinds: string[] = [];
  if (cash > 0) kinds.push('cash');
  if (card > 0) kinds.push('card');
  if (coins > 0) kinds.push('rbcoins');
  if (kinds.length === 0) return null;
  if (kinds.length > 1) return 'combined';
  return kinds[0] ?? null;
}

/**
 * Metoda pro řádek v souhrnu detailu objednávky.
 * U zaplacené: kořenové `paymentMethod` / rozpad — ne legacy `payment.method: manual`.
 */
export function shopOrderPaymentMethodForDisplay(
  order: Pick<
    ShopOrderDetailUi,
    'paymentState' | 'paymentMethod' | 'remainderPaymentMethod' | 'payment'
  >
): string | null {
  if (order.paymentState === 'paid') {
    const fromRoot = order.paymentMethod?.trim();
    if (fromRoot) return fromRoot;
    const fromBreakdown = shopOrderPaymentMethodFromBreakdown(order.payment.breakdown);
    if (fromBreakdown) return fromBreakdown;
    const legacy = order.payment.method?.trim().toLowerCase();
    if (legacy && legacy !== 'manual') {
      return order.payment.method;
    }
    return null;
  }
  const remainder = order.remainderPaymentMethod?.trim();
  const method = order.payment.method?.trim();
  return remainder || method || null;
}