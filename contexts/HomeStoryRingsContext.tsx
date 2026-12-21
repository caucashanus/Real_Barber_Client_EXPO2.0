import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

import { fetchEmployeeStories } from '@/api/publicHomeStories';
import HomeStoryViewerModal, {
  type HomeStoryViewerAuthor,
} from '@/components/home/stories/HomeStoryViewerModal';
import type { Locale } from '@/contexts/LanguageContext';
import {
  mapEmployeeStoriesToViewer,
  resolveStoryStartIndex,
  type HomeStoryViewerStory,
} from '@/utils/homeStoryViewerModel';
import type { HomeStoryRingTile } from '@/utils/homeStoryRingTiles';

type OpenOptions = {
  chain?: boolean;
};

type ViewerSession = {
  author: HomeStoryViewerAuthor;
  stories: HomeStoryViewerStory[];
  storyIndex: number;
  chainTileIndex: number;
  chainEnabled: boolean;
};

type HomeStoryRingsContextValue = {
  tiles: HomeStoryRingTile[];
  tilesByEmployeeId: Record<string, HomeStoryRingTile>;
  loadingEmployeeId: string | null;
  openStoriesFromTile: (tile: HomeStoryRingTile, options?: OpenOptions) => Promise<void>;
};

const HomeStoryRingsContext = createContext<HomeStoryRingsContextValue | null>(null);

type ProviderProps = {
  children: React.ReactNode;
  tiles: HomeStoryRingTile[];
  locale: Locale;
};

export function HomeStoryRingsProvider({ children, tiles, locale }: ProviderProps) {
  const openingRef = useRef(false);
  const chainTilesRef = useRef<HomeStoryRingTile[] | null>(null);
  const [loadingEmployeeId, setLoadingEmployeeId] = useState<string | null>(null);
  const [session, setSession] = useState<ViewerSession | null>(null);
  const [chainAwaiting, setChainAwaiting] = useState(false);

  const tilesByEmployeeId = useMemo(() => {
    const index: Record<string, HomeStoryRingTile> = {};
    for (const tile of tiles) {
      index[tile.employeeId] = tile;
    }
    return index;
  }, [tiles]);

  const loadStoriesForTile = useCallback(
    async (tile: HomeStoryRingTile): Promise<ViewerSession | null> => {
      const data = await fetchEmployeeStories(tile.slug, locale);
      if (!data?.stories.length) return null;
      const stories = mapEmployeeStoriesToViewer(data.stories);
      const storyIndex = resolveStoryStartIndex(stories, tile.previewStoryId);
      return {
        author: {
          employeeId: tile.employeeId,
          name: tile.name,
          avatarUrl: tile.avatarUrl,
        },
        stories,
        storyIndex,
        chainTileIndex: tiles.findIndex((t) => t.employeeId === tile.employeeId),
        chainEnabled: false,
      };
    },
    [locale, tiles]
  );

  const openStoriesFromTile = useCallback(
    async (tile: HomeStoryRingTile, options?: OpenOptions) => {
      if (openingRef.current) return;
      openingRef.current = true;
      setLoadingEmployeeId(tile.employeeId);
      try {
        const nextSession = await loadStoriesForTile(tile);
        if (!nextSession) return;
        chainTilesRef.current = options?.chain ? tiles : null;
        setSession({ ...nextSession, chainEnabled: Boolean(options?.chain) });
      } finally {
        setLoadingEmployeeId(null);
        openingRef.current = false;
      }
    },
    [loadStoriesForTile, tiles]
  );

  const closeViewer = useCallback(() => {
    chainTilesRef.current = null;
    setSession(null);
    setChainAwaiting(false);
  }, []);

  const onStoryIndexChange = useCallback((index: number) => {
    setSession((prev) => (prev ? { ...prev, storyIndex: index } : prev));
  }, []);

  const onStoriesExhausted = useCallback(async () => {
    const chain = chainTilesRef.current;
    if (!session || !chain) {
      closeViewer();
      return;
    }
    const nextTileIndex = session.chainTileIndex + 1;
    if (nextTileIndex >= chain.length) {
      closeViewer();
      return;
    }
    if (openingRef.current) return;
    openingRef.current = true;
    setChainAwaiting(true);
    const nextTile = chain[nextTileIndex]!;
    setLoadingEmployeeId(nextTile.employeeId);
    try {
      const nextSession = await loadStoriesForTile(nextTile);
      if (!nextSession) {
        closeViewer();
        return;
      }
      setSession({ ...nextSession, chainTileIndex: nextTileIndex, chainEnabled: true });
    } finally {
      setLoadingEmployeeId(null);
      setChainAwaiting(false);
      openingRef.current = false;
    }
  }, [closeViewer, loadStoriesForTile, session]);

  const value = useMemo(
    () => ({
      tiles,
      tilesByEmployeeId,
      loadingEmployeeId,
      openStoriesFromTile,
    }),
    [loadingEmployeeId, openStoriesFromTile, tiles, tilesByEmployeeId]
  );

  return (
    <HomeStoryRingsContext.Provider value={value}>
      {children}
      <HomeStoryViewerModal
        visible={session != null}
        author={session?.author ?? null}
        stories={session?.stories ?? []}
        storyIndex={session?.storyIndex ?? 0}
        locale={locale}
        awaitingChain={chainAwaiting}
        onClose={closeViewer}
        onStoryIndexChange={onStoryIndexChange}
        onStoriesExhausted={session?.chainEnabled ? onStoriesExhausted : undefined}
      />
    </HomeStoryRingsContext.Provider>
  );
}

export function useHomeStoryRings(): HomeStoryRingsContextValue {
  const ctx = useContext(HomeStoryRingsContext);
  if (!ctx) {
    throw new Error('useHomeStoryRings must be used within HomeStoryRingsProvider');
  }
  return ctx;
}

export function useOptionalHomeStoryRings(): HomeStoryRingsContextValue | null {
  return useContext(HomeStoryRingsContext);
}