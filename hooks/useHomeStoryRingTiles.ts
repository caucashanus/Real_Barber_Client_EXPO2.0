import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { useAuth } from '@/contexts/AuthContext';
import type { Locale } from '@/contexts/LanguageContext';
import {
  indexHomeStoryRingTilesByEmployeeId,
  loadHomeStoryRingTiles,
  type HomeStoryRingTile,
} from '@/utils/homeStoryRingTiles';

type Options = { enabled?: boolean };

export function useHomeStoryRingTiles(locale: Locale, options?: Options) {
  const enabled = options?.enabled !== false;
  const { apiToken } = useAuth();
  const [tiles, setTiles] = useState<HomeStoryRingTile[]>([]);

  const refresh = useCallback(async () => {
    try {
      setTiles(await loadHomeStoryRingTiles(locale, apiToken));
    } catch {
      setTiles([]);
    }
  }, [apiToken, locale]);

  useFocusEffect(
    useCallback(() => {
      if (enabled) void refresh();
    }, [enabled, refresh])
  );

  const tilesByEmployeeId = useMemo(
    () => indexHomeStoryRingTilesByEmployeeId(tiles),
    [tiles]
  );

  return { tiles, tilesByEmployeeId, refresh };
}