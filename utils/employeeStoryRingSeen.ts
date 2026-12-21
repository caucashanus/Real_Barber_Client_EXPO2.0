import AsyncStorage from '@react-native-async-storage/async-storage';

import type { EmployeeStoryViewerItem } from '@/utils/employeeStories';

const STORAGE_KEY = 'employee_story_ring_seen_v1';

export type EmployeeStoryRingSeenEntry = {
  previewStoryId: string;
  fingerprint: string;
};

export type EmployeeStoryRingSeenMap = Record<string, EmployeeStoryRingSeenEntry>;

let cache: EmployeeStoryRingSeenMap = {};
let hydrated = false;
let hydratePromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeEmployeeStoryRingSeen(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getEmployeeStoryRingSeenSnapshot(): EmployeeStoryRingSeenMap {
  return cache;
}

export async function hydrateEmployeeStoryRingSeen(): Promise<void> {
  if (hydrated) return;
  if (!hydratePromise) {
    hydratePromise = (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as EmployeeStoryRingSeenMap;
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

export function storyTrayFingerprint(stories: Pick<EmployeeStoryViewerItem, 'id'>[]): string {
  return [...stories]
    .map((s) => s.id)
    .filter(Boolean)
    .sort()
    .join('\0');
}

/** Neviděné storíčka — barevný ring (Instagram). */
export function isEmployeeStoryRingUnseen(
  seen: EmployeeStoryRingSeenMap,
  employeeId: string,
  previewStoryId: string
): boolean {
  if (!employeeId || !previewStoryId) return false;
  const entry = seen[employeeId];
  if (!entry) return true;
  return entry.previewStoryId !== previewStoryId;
}

export async function markEmployeeStoryTraySeen(
  employeeId: string,
  previewStoryId: string,
  stories: Pick<EmployeeStoryViewerItem, 'id'>[]
): Promise<void> {
  if (!employeeId || !previewStoryId || stories.length === 0) return;
  await hydrateEmployeeStoryRingSeen();
  const fingerprint = storyTrayFingerprint(stories);
  cache = {
    ...cache,
    [employeeId]: { previewStoryId, fingerprint },
  };
  emit();
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // best-effort
  }
}