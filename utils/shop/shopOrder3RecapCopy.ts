import type { ShopCheckoutPreview, ShopShippingAddress } from '@real-barber/crm-client';

import { getBranchContactMeta } from '@/constants/branchContacts';
import { resolveInternalBranchIdFromCrmUuid } from '@/constants/crmBranchIds';
import type { TranslationKey } from '@/locales';
import type { ShopCheckoutPaymentMethod } from '@/constants/shopCheckoutPaymentMethod';

export type ShopOrder3FulfillmentRecap = {
  icon: 'Store' | 'Truck' | 'Smartphone';
  title: string;
  detail: string;
};

function formatShippingAddress(address: ShopShippingAddress): string {
  const street = address.street?.trim() ?? '';
  const city = address.city?.trim() ?? '';
  const zip = address.postalCode?.trim() ?? '';
  const cityLine = [zip, city].filter(Boolean).join(' ');
  return [street, cityLine].filter(Boolean).join(', ');
}

export function shopOrder3FulfillmentRecapLine(
  preview: ShopCheckoutPreview,
  pickupBranchId: string | null,
  shippingAddress: ShopShippingAddress,
  t: (key: TranslationKey) => string
): ShopOrder3FulfillmentRecap {
  const mode = preview.fulfillmentMode;
  if (mode === 'digital_only') {
    return {
      icon: 'Smartphone',
      title: t('shopOrder3RecapDigitalTitle'),
      detail: t('shopOrder3RecapDigitalDetail'),
    };
  }
  if (mode === 'shipping') {
    return {
      icon: 'Truck',
      title: t('shopOrder3RecapShippingTitle'),
      detail: formatShippingAddress(shippingAddress) || t('shopOrder3RecapShippingFallback'),
    };
  }
  const internalId = pickupBranchId
    ? resolveInternalBranchIdFromCrmUuid(pickupBranchId)
    : null;
  const meta = internalId ? getBranchContactMeta(internalId) : null;
  return {
    icon: 'Store',
    title: meta?.shortLabel ?? t('shopOrder3RecapPickupFallback'),
    detail: meta?.address?.trim() ?? '',
  };
}

const PAYMENT_LABEL_KEYS: Record<ShopCheckoutPaymentMethod, TranslationKey> = {
  qr_bank_transfer: 'shopPaymentQrInstant',
  cash_on_pickup: 'shopPaymentCash',
  card_on_pickup: 'shopPaymentCard',
};

export function shopOrder3PaymentRecapLabel(
  paymentMethod: ShopCheckoutPaymentMethod,
  t: (key: TranslationKey) => string
): string {
  return t(PAYMENT_LABEL_KEYS[paymentMethod]);
}

export function shopOrder3ShippingFeeLabel(
  preview: ShopCheckoutPreview,
  t: (key: TranslationKey) => string
): string {
  if (preview.fulfillmentMode === 'pickup') return t('shopOrder3PickupServiceFee');
  return t('shopOrder3ShippingFee');
}