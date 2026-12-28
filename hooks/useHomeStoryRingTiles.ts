import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { useAuth } from '@/contexts/AuthContext';
import type { Locale } from '@/contexts/LanguageContext';
import {
  indexHomeStoryRingTilesByEmployeeId,
  loadHomeStoryRingTiles,
  type HomeStoryRingTile,
  type HomeStoryRingsLoadResult,
} from '@/utils/homeStoryRingTiles';

type Options = { enabled?: boolean };

export function useHomeStoryRingTiles(locale: Locale, options?: Options) {
  const enabled = options?.enabled !== false;
  const { apiToken } = useAuth();
  const [payload, setPayload] = useState<HomeStoryRingsLoadResult>({ tiles: [] });

  const refresh = useCallback(async () => {
    if (!apiToken?.trim()) {
      setPayload({ tiles: [] });
      return;
    }
    try {
      setPayload(await loadHomeStoryRingTiles(locale, apiToken));
    } catch {
      setPayload({ tiles: [] });
    }
  }, [apiToken, locale]);

  useFocusEffect(
    useCallback(() => {
      if (enabled) void refresh();
    }, [enabled, refresh])
  );

  const tilesByEmployeeId = useMemo(
    () => indexHomeStoryRingTilesByEmployeeId(payload.tiles),
    [payload.tiles]
  );

  return {
    tiles: payload.tiles,
    unviewedRingCount: payload.unviewedRingCount,
    authenticated: payload.authenticated,
    tilesByEmployeeId,
    refresh,
  };
}