/**
 * Strukturovaný `fulfillment` z CRM detailu objednávky (pickup / shipping / digital).
 */

export type ShopOrderFulfillmentPickupUi = {
  branchId: string | null;
  branchName: string;
  formattedAddress: string;
  mapUrl: string | null;
  country: string | null;
};

export type ShopOrderFulfillmentShippingUi = {
  recipientName: string | null;
  formattedAddress: string;
  street: string | null;
  city: string | null;
  postalCode: string | null;
  country: string | null;
  phone: string | null;
  carrier: string | null;
  trackingNumber: string | null;
};

export type ShopOrderFulfillmentDetailUi = {
  mode: string;
  pickup: ShopOrderFulfillmentPickupUi | null;
  shipping: ShopOrderFulfillmentShippingUi | null;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function parsePickup(raw: unknown): ShopOrderFulfillmentPickupUi | null {
  const row = asRecord(raw);
  if (!row) return null;
  const branchName = asString(row.branchName)?.trim() || '';
  const formattedAddress = asString(row.formattedAddress)?.trim() || '';
  if (!branchName && !formattedAddress) return null;
  return {
    branchId: asString(row.branchId)?.trim() || null,
    branchName,
    formattedAddress,
    mapUrl: asString(row.mapUrl)?.trim() || null,
    country: asString(row.country)?.trim() || null,
  };
}

function parseShipping(raw: unknown): ShopOrderFulfillmentShippingUi | null {
  const row = asRecord(raw);
  if (!row) return null;
  const formattedAddress = asString(row.formattedAddress)?.trim() || '';
  const street = asString(row.street)?.trim() || null;
  const city = asString(row.city)?.trim() || null;
  if (!formattedAddress && !street && !city) return null;
  return {
    recipientName: asString(row.recipientName)?.trim() || null,
    formattedAddress,
    street,
    city,
    postalCode: asString(row.postalCode)?.trim() || null,
    country: asString(row.country)?.trim() || null,
    phone: asString(row.phone)?.trim() || null,
    carrier: asString(row.carrier)?.trim() || null,
    trackingNumber: asString(row.trackingNumber)?.trim() || null,
  };
}

export function parseShopOrderFulfillmentDetail(
  fulfillment: Record<string, unknown> | null | undefined,
  fulfillmentMode: string | null | undefined
): ShopOrderFulfillmentDetailUi | null {
  const root = fulfillment ?? {};
  const mode = asString(root.mode)?.trim() || fulfillmentMode?.trim() || '';
  if (!mode) return null;

  const pickup = parsePickup(root.pickup);
  const shipping = parseShipping(root.shipping);
  if (!pickup && !shipping && mode === 'digital_only') {
    return { mode, pickup: null, shipping: null };
  }
  if (!pickup && !shipping) return null;

  return { mode, pickup, shipping };
}

export type ShopOrderShippingDisplayUi = {
  recipientName: string | null;
  addressLine: string | null;
  phone: string | null;
  carrierLine: string | null;
};

function composeShippingStreetLine(shipping: ShopOrderFulfillmentShippingUi): string {
  return [shipping.street, shipping.postalCode, shipping.city].filter(Boolean).join(', ');
}

function shippingAddressWithoutRecipientName(formatted: string, recipientName: string): string {
  const trimmed = formatted.trim();
  if (trimmed.startsWith(recipientName)) {
    return trimmed.slice(recipientName.length).replace(/^[,;\s–-]+/, '').trim();
  }
  return trimmed;
}

/** Jméno, adresa a telefon zvlášť — u `formattedAddress` bez opakování jména na řádku adresy. */
export function shopOrderShippingDisplay(
  shipping: ShopOrderFulfillmentShippingUi
): ShopOrderShippingDisplayUi {
  const recipientName = shipping.recipientName?.trim() || null;
  const phone = shipping.phone?.trim() || null;
  const carrierLine =
    [shipping.carrier, shipping.trackingNumber].filter(Boolean).join(' · ') || null;

  const composed = composeShippingStreetLine(shipping);
  const formatted = shipping.formattedAddress?.trim() || '';

  let addressLine: string | null = null;
  if (composed) {
    addressLine = composed;
  } else if (formatted) {
    addressLine = recipientName
      ? shippingAddressWithoutRecipientName(formatted, recipientName) || null
      : formatted;
  }

  return { recipientName, addressLine, phone, carrierLine };
}

/** In-app map screen (`/screens/map`) — geocode focus from pickup address / branch name. */
export function buildShopPickupMapScreenHref(
  pickup: Pick<ShopOrderFulfillmentPickupUi, 'branchName' | 'formattedAddress'>
): string | null {
  const mapQuery = pickup.formattedAddress.trim() || pickup.branchName.trim();
  if (!mapQuery) return null;
  const mapLabel = pickup.branchName.trim() || mapQuery;
  return `/screens/map?mapQuery=${encodeURIComponent(mapQuery)}&mapLabel=${encodeURIComponent(mapLabel)}`;
}