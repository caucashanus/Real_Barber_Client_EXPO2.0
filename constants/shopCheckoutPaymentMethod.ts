/** Parita web `shopCheckoutPaymentMethod.ts` — řetězce do POST checkout/orders. */
export const SHOP_CHECKOUT_PAYMENT_METHODS = [
  'qr_bank_transfer',
  'cash_on_pickup',
  'card_on_pickup',
] as const;

export type ShopCheckoutPaymentMethod = (typeof SHOP_CHECKOUT_PAYMENT_METHODS)[number];