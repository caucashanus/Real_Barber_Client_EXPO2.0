import { fetchHomeStoryRings, type HomeStoryRingItemRaw } from '@/api/publicHomeStories';
import type { Locale } from '@/contexts/LanguageContext';

export type HomeStoryRingTile = {
  employeeId: string;
  slug: string;
  previewStoryId: string;
  name: string;
  thumb: string;
  avatarUrl: string | null;
};

function localizedEmployeeWebUrl(
  employee: HomeStoryRingItemRaw['employee'],
  locale: Locale
): string | null {
  if (locale === 'en') return employee.webUrlEn?.trim() || employee.webUrl?.trim() || null;
  if (locale === 'uk') return employee.webUrlUk?.trim() || employee.webUrl?.trim() || null;
  return employee.webUrl?.trim() || null;
}

export function slugFromEmployeeWebUrl(webUrl: string): string | null {
  const trimmed = webUrl.trim();
  if (!trimmed) return null;
  try {
    const pathname = trimmed.startsWith('http')
      ? new URL(trimmed).pathname
      : trimmed.split('?')[0] ?? trimmed;
    const segment = pathname.split('/').filter(Boolean).pop();
    return segment?.trim() || null;
  } catch {
    const segment = trimmed.split('/').filter(Boolean).pop();
    return segment?.trim() || null;
  }
}

function localizedEmployeeName(
  employee: HomeStoryRingItemRaw['employee'],
  locale: Locale
): string | null {
  if (locale === 'en') {
    const name = employee.displayNameEn?.trim() || employee.displayName?.trim();
    return name || null;
  }
  if (locale === 'uk') {
    const name = employee.displayNameUk?.trim() || employee.displayName?.trim();
    return name || null;
  }
  const name = employee.displayName?.trim();
  return name || null;
}

/** Parita web `buildHomeStoryRingTiles`. */
export function buildHomeStoryRingTiles(
  rings: HomeStoryRingItemRaw[],
  locale: Locale
): HomeStoryRingTile[] {
  const tiles: HomeStoryRingTile[] = [];
  for (const item of rings) {
    const webUrl = localizedEmployeeWebUrl(item.employee, locale);
    if (!webUrl) continue;
    const slug = slugFromEmployeeWebUrl(webUrl);
    if (!slug) continue;
    const thumb = item.preview.thumbnailUrl?.trim();
    if (!thumb) continue;
    const name = localizedEmployeeName(item.employee, locale);
    if (!name) continue;
    const previewStoryId = item.preview.storyId?.trim();
    if (!previewStoryId) continue;
    tiles.push({
      employeeId: item.employee.id,
      slug,
      previewStoryId,
      name,
      thumb,
      avatarUrl: item.employee.avatarUrl?.trim() || null,
    });
  }
  return tiles;
}

export function indexHomeStoryRingTilesByEmployeeId(
  tiles: HomeStoryRingTile[]
): Record<string, HomeStoryRingTile> {
  const index: Record<string, HomeStoryRingTile> = {};
  for (const tile of tiles) {
    index[tile.employeeId] = tile;
  }
  return index;
}

export async function loadHomeStoryRingTiles(
  locale: Locale,
  apiToken?: string | null
): Promise<HomeStoryRingTile[]> {
  const data = await fetchHomeStoryRings(locale, apiToken);
  return buildHomeStoryRingTiles(data.rings, locale);
}