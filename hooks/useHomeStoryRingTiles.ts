import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import type { Locale } from '@/contexts/LanguageContext';
import {
  indexHomeStoryRingTilesByEmployeeId,
  loadHomeStoryRingTiles,
  type HomeStoryRingTile,
} from '@/utils/homeStoryRingTiles';

type Options = { enabled?: boolean };

export function useHomeStoryRingTiles(locale: Locale, options?: Options) {
  const enabled = options?.enabled !== false;
  const [tiles, setTiles] = useState<HomeStoryRingTile[]>([]);

  const refresh = useCallback(async () => {
    try {
      setTiles(await loadHomeStoryRingTiles(locale));
    } catch {
      setTiles([]);
    }
  }, [locale]);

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