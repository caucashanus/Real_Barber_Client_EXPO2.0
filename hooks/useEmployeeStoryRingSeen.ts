import { useCallback, useEffect, useSyncExternalStore } from 'react';

import type { HomeStoryRingVariant } from '@/components/home/stories/HomeStoryRingAvatar';
import type { EmployeeStoryViewerItem } from '@/utils/employeeStories';
import {
  employeeStoryRingHasUnviewed,
  getEmployeeStoryViewsSnapshot,
  hydrateEmployeeStoryViews,
  markEmployeeStoriesViewed,
  subscribeEmployeeStoryViews,
  syncKnownActiveStoryIds,
  type EmployeeStoryViewsStore,
} from '@/utils/employeeStoryViewState';

export function useEmployeeStoryRingSeen() {
  const store = useSyncExternalStore(
    subscribeEmployeeStoryViews,
    getEmployeeStoryViewsSnapshot,
    getEmployeeStoryViewsSnapshot
  );

  useEffect(() => {
    void hydrateEmployeeStoryViews();
  }, []);

  const isUnseen = useCallback(
    (employeeId: string, previewStoryId: string) =>
      employeeStoryRingHasUnviewed(store, employeeId, previewStoryId),
    [store]
  );

  const variantFor = useCallback(
    (employeeId: string, previewStoryId: string): HomeStoryRingVariant =>
      isUnseen(employeeId, previewStoryId) ? 'active' : 'muted',
    [isUnseen]
  );

  const syncActiveStoryIds = useCallback((employeeId: string, storyIds: string[]) => {
    syncKnownActiveStoryIds(employeeId, storyIds);
  }, []);

  const markStoriesViewed = useCallback(
    async (employeeId: string, storyIds: string[], activeStoryIds?: string[]) => {
      await markEmployeeStoriesViewed(employeeId, storyIds, activeStoryIds);
    },
    []
  );

  return {
    store: store as EmployeeStoryViewsStore,
    isUnseen,
    variantFor,
    syncActiveStoryIds,
    markStoriesViewed,
  };
}