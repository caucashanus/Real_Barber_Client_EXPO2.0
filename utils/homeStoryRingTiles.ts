import {
  fetchHomeStoryRings,
  type HomeStoryRingItemRaw,
  type HomeStoryRingsMeta,
} from '@/api/publicHomeStories';
import type { HomeStoryRingVariant } from '@/components/home/stories/HomeStoryRingAvatar';
import type { Locale } from '@/contexts/LanguageContext';
import {
  employeeStoryRingHasUnviewed,
  type EmployeeStoryViewsStore,
} from '@/utils/employeeStoryViewState';

export type HomeStoryRingTile = {
  employeeId: string;
  slug: string;
  previewStoryId: string;
  name: string;
  thumb: string;
  avatarUrl: string | null;
  likesCount: number;
  likedByMe: boolean;
  previewIsViewed: boolean;
};

export type HomeStoryRingsLoadResult = {
  tiles: HomeStoryRingTile[];
  unviewedRingCount?: number;
  authenticated?: boolean;
};

export type HomeStoryRingsSyncPayload = HomeStoryRingsLoadResult;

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

function normalizeLikesCount(value: number | null | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}

export function normalizeUnviewedRingCount(raw: unknown): number | undefined {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0) return undefined;
  return Math.floor(raw);
}

export function parseHomeStoryRingsMeta(meta?: HomeStoryRingsMeta): {
  unviewedRingCount?: number;
  authenticated?: boolean;
} {
  const unviewedRingCount = normalizeUnviewedRingCount(meta?.unviewedRingCount);
  const authenticated = meta?.authenticated === true;
  return {
    ...(unviewedRingCount !== undefined ? { unviewedRingCount } : {}),
    ...(authenticated ? { authenticated } : {}),
  };
}

/** Duhová / šedá — CRM `meta.unviewedRingCount` + lokální pás (po projetí vieweru). */
export function homeStoryRingVariantForTile(
  ringIndex: number,
  unviewedRingCount: number | undefined,
  store: EmployeeStoryViewsStore,
  tile: Pick<HomeStoryRingTile, 'employeeId' | 'previewStoryId'>
): HomeStoryRingVariant {
  const trayHasUnviewed = employeeStoryRingHasUnviewed(
    store,
    tile.employeeId,
    tile.previewStoryId
  );
  if (!trayHasUnviewed) return 'muted';
  if (unviewedRingCount === undefined) return 'active';
  return ringIndex < unviewedRingCount ? 'active' : 'muted';
}

/** @deprecated Prefer `homeStoryRingVariantForTile` */
export function homeStoryRingVariantForIndex(
  ringIndex: number,
  unviewedRingCount?: number
): HomeStoryRingVariant {
  if (unviewedRingCount === undefined) return 'muted';
  return ringIndex < unviewedRingCount ? 'active' : 'muted';
}

/** Parita web `buildHomeStoryRingTiles` — pořadí z API, bez vlastního sortu. */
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
      likesCount: normalizeLikesCount(item.preview.likesCount),
      likedByMe: item.preview.likedByMe === true,
      previewIsViewed: item.preview.isViewed === true,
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
): Promise<HomeStoryRingsLoadResult> {
  const data = await fetchHomeStoryRings(locale, apiToken);
  const { unviewedRingCount, authenticated } = parseHomeStoryRingsMeta(data.meta);
  return {
    tiles: buildHomeStoryRingTiles(data.rings, locale),
    ...(unviewedRingCount !== undefined ? { unviewedRingCount } : {}),
    ...(authenticated ? { authenticated } : {}),
  };
}