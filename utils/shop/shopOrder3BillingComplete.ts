import { validatePhoneDigits } from '@/utils/phone';

export type ShopOrder3BillingFields = {
  firstName: string;
  lastName: string;
  email: string;
  countryCode: string;
  phone: string;
};

export function isShopOrder3EmailValid(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function isShopOrder3BillingComplete(fields: ShopOrder3BillingFields): boolean {
  if (fields.firstName.trim().length < 1) return false;
  if (fields.lastName.trim().length < 1) return false;
  if (!isShopOrder3EmailValid(fields.email)) return false;
  const phoneCheck = validatePhoneDigits(fields.phone, { countryCode: fields.countryCode });
  return phoneCheck.valid;
}