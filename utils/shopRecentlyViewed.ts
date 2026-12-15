import type { ShopReviewStats } from '@real-barber/crm-client';
import { parseShopReviewStats } from '@real-barber/crm-client';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@rb_shop_recent_products_v1';
const MAX_ITEMS = 12;

export type ShopRecentProduct = {
  id: string;
  name: string;
  imageUrl: string | null;
  reviewStats?: ShopReviewStats | null;
};

function readStoredReviewStats(raw: unknown): ShopReviewStats | null | undefined {
  if (raw === undefined) return undefined;
  return parseShopReviewStats(raw);
}

export async function readShopRecentProducts(): Promise<ShopRecentProduct[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const out: ShopRecentProduct[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const row = item as ShopRecentProduct & { reviewStats?: unknown };
      if (typeof row.id !== 'string' || !row.id.trim()) continue;
      out.push({
        id: row.id.trim(),
        name: typeof row.name === 'string' ? row.name : '',
        imageUrl: typeof row.imageUrl === 'string' ? row.imageUrl : null,
        reviewStats: readStoredReviewStats(row.reviewStats),
      });
    }
    return out;
  } catch {
    return [];
  }
}

export async function pushShopRecentProduct(entry: ShopRecentProduct): Promise<void> {
  const id = entry.id.trim();
  if (!id) return;
  const prev = await readShopRecentProducts();
  const next = [
    {
      ...entry,
      id,
      name: entry.name.trim() || entry.id,
      reviewStats: entry.reviewStats ?? null,
    },
    ...prev.filter((x) => x.id !== id),
  ].slice(0, MAX_ITEMS);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}