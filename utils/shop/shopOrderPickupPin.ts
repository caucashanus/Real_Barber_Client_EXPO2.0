/** CRM `pickupPin` — zobrazit jen když není prázdný (parita web `shopOrderPickupPin.ts`). */
export function normalizeShopOrderPickupPin(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : null;
}