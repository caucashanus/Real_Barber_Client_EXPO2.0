import { useCallback, useEffect, useMemo, useState } from 'react';

import type { CrmClient } from '@/api/auth';
import { clientToBookingReservationContactBestEffort } from '@/lib/booking/authContact';
import type { ShopCheckoutContact } from '@/utils/shopCreateCheckoutOrderBody';
import { isShopOrder3BillingComplete } from '@/utils/shop/shopOrder3BillingComplete';
import { findPhoneCountryByIso2, phoneCountrySelectValueFromIso2 } from '@/utils/phoneCountryData';

function contactFromClient(client: CrmClient | null): ShopCheckoutContact {
  const base = clientToBookingReservationContactBestEffort(client);
  const digits = base.phone.replace(/\D/g, '');
  let countryCode = phoneCountrySelectValueFromIso2('CZ');
  let phone = base.phone;
  if (digits.startsWith('420') && digits.length >= 12) {
    countryCode = phoneCountrySelectValueFromIso2('CZ');
    phone = digits.slice(3);
  } else if (base.phone.replace(/\s/g, '').startsWith('+')) {
    const cz = findPhoneCountryByIso2('CZ');
    if (cz) countryCode = cz.value;
    phone = digits.startsWith('420') ? digits.slice(3) : digits;
  }
  return {
    firstName: base.firstName,
    lastName: base.lastName,
    email: base.email,
    countryCode,
    phone,
  };
}

export function useShopOrder3Billing(
  client: CrmClient | null,
  authReady: boolean,
  contact: ShopCheckoutContact,
  setContact: (next: ShopCheckoutContact) => void
) {
  const [billingEditing, setBillingEditing] = useState(true);
  const [prefilled, setPrefilled] = useState(false);

  useEffect(() => {
    if (!authReady || prefilled || !client) return;
    const next = contactFromClient(client);
    const empty =
      !contact.firstName.trim() &&
      !contact.lastName.trim() &&
      !contact.phone.trim();
    if (empty) {
      setContact(next);
    }
    setPrefilled(true);
  }, [
    authReady,
    client,
    contact.firstName,
    contact.lastName,
    contact.phone,
    prefilled,
    setContact,
  ]);

  const billingComplete = useMemo(() => isShopOrder3BillingComplete(contact), [contact]);

  useEffect(() => {
    if (!authReady || !prefilled) return;
    if (billingComplete) {
      setBillingEditing(false);
    }
  }, [authReady, billingComplete, prefilled]);

  const openBillingEditor = useCallback(() => {
    setBillingEditing(true);
  }, []);

  return {
    authPrefillReady: authReady && prefilled,
    billingEditing,
    billingComplete,
    openBillingEditor,
  };
}