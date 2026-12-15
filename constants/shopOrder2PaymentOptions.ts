import type { IconName } from '@/components/Icon';
import type { ShopCheckoutPaymentMethod } from '@/constants/shopCheckoutPaymentMethod';

export type ShopOrder2PaymentOption = {
  id: ShopCheckoutPaymentMethod;
  labelKey: 'shopPaymentQrInstant' | 'shopPaymentCash' | 'shopPaymentCard';
  icon: IconName;
};

export const SHOP_ORDER_2_PAYMENT_OPTIONS: ShopOrder2PaymentOption[] = [
  { id: 'qr_bank_transfer', labelKey: 'shopPaymentQrInstant', icon: 'QrCode' },
  { id: 'cash_on_pickup', labelKey: 'shopPaymentCash', icon: 'Banknote' },
  { id: 'card_on_pickup', labelKey: 'shopPaymentCard', icon: 'CreditCard' },
];

export type ShopFulfillmentChoiceForPayment = 'pickup' | 'shipping';

/** Doručení — jen QR; vyzvednutí — QR + platba při převzetí. */
export function shopOrder2PaymentOptionsForFulfillment(
  choice: ShopFulfillmentChoiceForPayment
): ShopOrder2PaymentOption[] {
  if (choice === 'shipping') {
    return SHOP_ORDER_2_PAYMENT_OPTIONS.filter((o) => o.id === 'qr_bank_transfer');
  }
  return SHOP_ORDER_2_PAYMENT_OPTIONS;
}

export function shopOrder2PaymentAllowedForFulfillment(
  paymentMethod: ShopCheckoutPaymentMethod | null | undefined,
  choice: ShopFulfillmentChoiceForPayment | null
): boolean {
  if (!paymentMethod || !choice) return false;
  return shopOrder2PaymentOptionsForFulfillment(choice).some((o) => o.id === paymentMethod);
}