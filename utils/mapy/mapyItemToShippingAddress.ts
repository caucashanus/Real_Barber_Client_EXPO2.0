import type { ShopShippingAddress } from '@real-barber/crm-client';

import type { MapySuggestItem } from '@/utils/mapy/mapySuggestTypes';

function entityName(item: MapySuggestItem, type: string): string | undefined {
  const row = item.regionalStructure?.find((r) => r.type === type);
  const name = row?.name?.trim();
  return name || undefined;
}

/** Parita web `mapyItemToShopShippingAddress`. */
export function mapyItemToShopShippingAddress(item: MapySuggestItem): ShopShippingAddress {
  const city =
    entityName(item, 'regional.municipality') ??
    entityName(item, 'regional.municipality_part') ??
    '';
  const countryRaw =
    entityName(item, 'regional.country')?.length === 2
      ? entityName(item, 'regional.country')
      : item.regionalStructure?.find((r) => r.type === 'regional.country')?.isoCode ?? 'CZ';
  return {
    street: item.name.trim(),
    city: city.trim(),
    postalCode: (item.zip ?? '').trim(),
    country: (countryRaw ?? 'CZ').trim() || 'CZ',
  };
}