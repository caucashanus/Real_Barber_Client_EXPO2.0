import { useCallback, useEffect, useSyncExternalStore } from 'react';

import type { HomeStoryRingVariant } from '@/components/home/stories/HomeStoryRingAvatar';
import {
  getEmployeeStoryRingSeenSnapshot,
  hydrateEmployeeStoryRingSeen,
  isEmployeeStoryRingUnseen,
  markEmployeeStoryTraySeen,
  subscribeEmployeeStoryRingSeen,
  type EmployeeStoryRingSeenMap,
} from '@/utils/employeeStoryRingSeen';
import type { EmployeeStoryViewerItem } from '@/utils/employeeStories';

export function useEmployeeStoryRingSeen() {
  const seen = useSyncExternalStore(
    subscribeEmployeeStoryRingSeen,
    getEmployeeStoryRingSeenSnapshot,
    getEmployeeStoryRingSeenSnapshot
  );

  useEffect(() => {
    void hydrateEmployeeStoryRingSeen();
  }, []);

  const isUnseen = useCallback(
    (employeeId: string, previewStoryId: string) =>
      isEmployeeStoryRingUnseen(seen, employeeId, previewStoryId),
    [seen]
  );

  const variantFor = useCallback(
    (employeeId: string, previewStoryId: string): HomeStoryRingVariant =>
      isUnseen(employeeId, previewStoryId) ? 'active' : 'muted',
    [isUnseen]
  );

  const markTraySeen = useCallback(
    async (
      employeeId: string,
      previewStoryId: string,
      stories: Pick<EmployeeStoryViewerItem, 'id'>[]
    ) => {
      await markEmployeeStoryTraySeen(employeeId, previewStoryId, stories);
    },
    []
  );

  return { seen: seen as EmployeeStoryRingSeenMap, isUnseen, variantFor, markTraySeen };
}