import { APP_DEEP_LINK_ORIGIN } from '@/constants/deepLinkConfig';
import type { MapySuggestItem } from '@/utils/mapy/mapySuggestTypes';

const MAPY_LANG_WHITELIST = new Set(['cs', 'en', 'uk']);

export function mapySuggestLang(locale: string): string {
  const base = locale.split('-')[0]?.toLowerCase() ?? 'cs';
  return MAPY_LANG_WHITELIST.has(base) ? base : 'cs';
}

function filterAddressItems(items: MapySuggestItem[]): MapySuggestItem[] {
  return items.filter((row) => row?.type === 'regional.address' && Boolean(row.name?.trim()));
}

/**
 * Web BFF — parita `GET /api/mapy/suggest` (§8.1 `docs/app-shop-parity-2026.md`).
 * Bez Authorization; Mapy klíč jen na serveru.
 */
export async function fetchMapySuggest(query: string, locale: string): Promise<MapySuggestItem[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const params = new URLSearchParams({
    q,
    lang: mapySuggestLang(locale),
  });

  const url = `${APP_DEEP_LINK_ORIGIN}/api/mapy/suggest?${params.toString()}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    throw new Error(`mapy_suggest_${res.status}`);
  }

  const data = (await res.json()) as { items?: MapySuggestItem[] };
  return filterAddressItems(data?.items ?? []);
}