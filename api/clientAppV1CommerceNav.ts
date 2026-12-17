import { fetchClientAppV1 } from '@/api/http';

export type ClientAppV1CommerceNav = {
  hasPurchases: boolean;
  activeOrdersCount: number;
};

/** Vrátí `null`, pokud v payloadu chybí `commerce` (staré CRM → fallback §8). */
export function parseClientAppV1CommerceNav(data: unknown): ClientAppV1CommerceNav | null {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  const root = data as Record<string, unknown>;
  if (!('commerce' in root)) return null;
  const row = root.commerce;
  const commerce =
    row && typeof row === 'object' && !Array.isArray(row)
      ? (row as Record<string, unknown>)
      : null;
  const hasPurchases = commerce?.hasPurchases === true;
  const activeRaw = commerce?.activeOrdersCount;
  const activeOrdersCount =
    typeof activeRaw === 'number' && Number.isFinite(activeRaw)
      ? Math.max(0, Math.floor(activeRaw))
      : 0;
  return { hasPurchases, activeOrdersCount };
}

export const EMPTY_COMMERCE_NAV: ClientAppV1CommerceNav = {
  hasPurchases: false,
  activeOrdersCount: 0,
};

export async function fetchClientAppV1CommerceNav(
  apiToken: string
): Promise<ClientAppV1CommerceNav | null> {
  try {
    const raw = await fetchClientAppV1<unknown>('/me', { apiToken });
    return parseClientAppV1CommerceNav(raw);
  } catch {
    return null;
  }
}