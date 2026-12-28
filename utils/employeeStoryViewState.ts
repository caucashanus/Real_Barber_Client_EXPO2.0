import AsyncStorage from '@react-native-async-storage/async-storage';

import { postStoryView } from '@/api/storyView';

const STORAGE_KEY = 'employee_story_views_v1';

type EmployeeEntry = {
  viewedStoryIds: string[];
  activeStoryIds?: string[];
};

export type EmployeeStoryViewsStore = Record<string, EmployeeEntry>;

let cache: EmployeeStoryViewsStore = {};
let hydrated = false;
let hydratePromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeEmployeeStoryViews(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getEmployeeStoryViewsSnapshot(): EmployeeStoryViewsStore {
  return cache;
}

export async function hydrateEmployeeStoryViews(): Promise<void> {
  if (hydrated) return;
  if (!hydratePromise) {
    hydratePromise = (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as EmployeeStoryViewsStore;
          if (parsed && typeof parsed === 'object') cache = parsed;
        }
      } catch {
        cache = {};
      } finally {
        hydrated = true;
      }
    })();
  }
  await hydratePromise;
}

async function persistStore(): Promise<void> {
  emit();
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // best-effort
  }
}

export function syncKnownActiveStoryIds(employeeId: string, activeStoryIds: string[]): void {
  const id = employeeId.trim();
  if (!id || activeStoryIds.length === 0) return;
  const entry = cache[id] ?? { viewedStoryIds: [] };
  cache = {
    ...cache,
    [id]: {
      ...entry,
      activeStoryIds: [...new Set(activeStoryIds.map((s) => s.trim()).filter(Boolean))],
    },
  };
  void persistStore();
}

export async function markEmployeeStoriesViewed(
  employeeId: string,
  storyIds: string[],
  activeStoryIds?: string[]
): Promise<void> {
  const id = employeeId.trim();
  if (!id || storyIds.length === 0) return;
  await hydrateEmployeeStoryViews();
  const entry = cache[id] ?? { viewedStoryIds: [] };
  const viewed = new Set(entry.viewedStoryIds);
  for (const storyId of storyIds) {
    const sid = storyId.trim();
    if (sid) viewed.add(sid);
  }
  const active =
    activeStoryIds && activeStoryIds.length > 0
      ? [...new Set(activeStoryIds.map((s) => s.trim()).filter(Boolean))]
      : entry.activeStoryIds;
  cache = {
    ...cache,
    [id]: {
      viewedStoryIds: [...viewed],
      activeStoryIds: active,
    },
  };
  await persistStore();
}

/** `true` = barevný IG ring (je neviděné storíčko). */
export function employeeStoryRingHasUnviewed(
  store: EmployeeStoryViewsStore,
  employeeId: string,
  previewStoryId: string
): boolean {
  const id = employeeId.trim();
  const preview = previewStoryId.trim();
  if (!id || !preview) return true;

  const entry = store[id];
  const viewed = new Set(entry?.viewedStoryIds ?? []);
  const active = entry?.activeStoryIds;

  if (active?.length) {
    return active.some((storyId) => !viewed.has(storyId));
  }

  return !viewed.has(preview);
}

/**
 * První story v pásu (pořadí z API), kterou uživatel ještě neviděl.
 * Vše viděno → 0 (nejstarší).
 */
export function firstUnviewedStoryTrayIndex(
  store: EmployeeStoryViewsStore,
  employeeId: string,
  orderedStoryIds: readonly string[]
): number {
  const id = employeeId.trim();
  if (!id || orderedStoryIds.length === 0) return 0;

  const viewed = new Set(store[id]?.viewedStoryIds ?? []);
  const idx = orderedStoryIds.findIndex((storyId) => {
    const sid = storyId.trim();
    return Boolean(sid) && !viewed.has(sid);
  });
  return idx >= 0 ? idx : 0;
}

/** CRM POST view + lokální store (home ring `unviewedRingCount` se aktualizuje až po GET). */
export async function persistStoryTrayViews(
  apiToken: string | null | undefined,
  employeeId: string,
  viewedStoryIds: string[],
  activeStoryIds: string[]
): Promise<void> {
  const token = apiToken?.trim();
  if (token && viewedStoryIds.length > 0) {
    await Promise.allSettled(viewedStoryIds.map((id) => postStoryView(token, id)));
  }
  await markEmployeeStoriesViewed(employeeId, viewedStoryIds, activeStoryIds);
}

export function storyIdsForTrayRange(
  orderedStoryIds: readonly string[],
  fromIndex: number,
  toIndex: number
): string[] {
  if (orderedStoryIds.length === 0 || toIndex < fromIndex) return [];
  const start = Math.max(0, fromIndex);
  const end = Math.min(orderedStoryIds.length - 1, toIndex);
  const ids: string[] = [];
  for (let i = start; i <= end; i += 1) {
    const sid = orderedStoryIds[i]?.trim();
    if (sid) ids.push(sid);
  }
  return ids;
}