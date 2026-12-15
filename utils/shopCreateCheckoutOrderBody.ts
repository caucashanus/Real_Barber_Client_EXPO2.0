import type { ShopCheckoutPreview, ShopShippingAddress } from '@real-barber/crm-client';

import type { ShopCheckoutPaymentMethod } from '@/constants/shopCheckoutPaymentMethod';
import { buildFullPhone } from '@/utils/phone';

export type ShopCheckoutContact = {
  firstName: string;
  lastName: string;
  email: string;
  countryCode: string;
  phone: string;
};

export type { ShopCheckoutPaymentMethod };

export function buildShopCreateCheckoutOrderBody(input: {
  cartId: string;
  preview: ShopCheckoutPreview;
  paymentMethod?: ShopCheckoutPaymentMethod | null;
  pickupBranchId: string | null;
  shippingAddress: ShopShippingAddress;
  contact: ShopCheckoutContact;
}): Record<string, unknown> {
  const { cartId, preview, paymentMethod, pickupBranchId, shippingAddress, contact } = input;
  const firstName = contact.firstName.trim();
  const lastName = contact.lastName.trim();
  const phone = buildFullPhone(contact.countryCode, contact.phone).trim();
  const email = contact.email.trim();
  const displayName = `${firstName} ${lastName}`.trim();

  const body: Record<string, unknown> = {
    cartId,
    fulfillmentMode: preview.fulfillmentMode,
    firstName,
    lastName,
    phone,
    customerName: displayName,
    customerPhone: phone,
    billingName: displayName,
    billingPhone: phone,
  };

  if (paymentMethod) {
    body.paymentMethod = paymentMethod;
  }

  if (email) {
    body.email = email;
    body.customerEmail = email;
    body.billingEmail = email;
  }

  if (preview.fulfillmentMode === 'pickup' && pickupBranchId) {
    body.pickupBranchId = pickupBranchId;
  }
  if (preview.fulfillmentMode === 'shipping') {
    body.shippingAddress = shippingAddress;
  }

  return body;
}