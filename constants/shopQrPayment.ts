/**
 * Údaje pro QR platbu e-shopu (IBAN mimo CRM). Parita web `shopQrPayment.ts`.
 */
export function getShopQrPaymentConfig() {
  const iban = (process.env.EXPO_PUBLIC_SHOP_QR_IBAN ?? '').replace(/\s+/g, '');
  const domesticAccount = (process.env.EXPO_PUBLIC_SHOP_QR_DOMESTIC ?? '').trim();
  const swift = (process.env.EXPO_PUBLIC_SHOP_QR_SWIFT ?? '').trim();
  const accountName = (process.env.EXPO_PUBLIC_SHOP_QR_ACCOUNT_NAME ?? '').trim() || 'Real Barber';
  const message = (process.env.EXPO_PUBLIC_SHOP_QR_MESSAGE ?? '').trim() || 'Real Barber e-shop';
  return {
    iban,
    domesticAccount,
    swift,
    accountName,
    message,
    configured: Boolean(iban),
  };
}