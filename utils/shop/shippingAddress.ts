import type { ShopShippingAddress } from '@real-barber/crm-client';

/** Parita web `isCompleteShopShippingAddress` — country se nekontroluje. */
export function isCompleteShopShippingAddress(
  address: ShopShippingAddress | null | undefined
): boolean {
  if (!address) return false;
  return (
    Boolean(address.street.trim()) &&
    Boolean(address.city.trim()) &&
    Boolean(address.postalCode.trim())
  );
}

export function normalizedShopShippingAddress(
  address: ShopShippingAddress
): ShopShippingAddress {
  return {
    street: address.street.trim(),
    city: address.city.trim(),
    postalCode: address.postalCode.trim(),
    country: (address.country?.trim() || 'CZ') as string,
  };
}