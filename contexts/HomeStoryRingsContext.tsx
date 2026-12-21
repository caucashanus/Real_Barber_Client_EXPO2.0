import { usePathname } from 'expo-router';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { fetchEmployeeStories } from '@/api/publicHomeStories';
import EmployeeStoryViewer, {
  type EmployeeStoryViewerAuthor,
} from '@/components/employee/stories/EmployeeStoryViewer';
import { barberDetailHref } from '@/constants/profileDetailRoutes';
import type { Locale } from '@/contexts/LanguageContext';
import { useHomeStoryRingTiles } from '@/hooks/useHomeStoryRingTiles';
import { useTranslation } from '@/hooks/useTranslation';
import {
  mapEmployeeStoriesForViewer,
  resolveStoryStartIndex,
  type EmployeeStoryViewerItem,
} from '@/utils/employeeStories';
import {
  indexHomeStoryRingTilesByEmployeeId,
  type HomeStoryRingTile,
} from '@/utils/homeStoryRingTiles';

type OpenOptions = { chain?: boolean };

type ViewerSession = {
  author: EmployeeStoryViewerAuthor;
  stories: EmployeeStoryViewerItem[];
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
const HomeStoryTilesSyncContext = createContext<(tiles: HomeStoryRingTile[]) => void>(() => {});

function HomeStoryViewerLayer({
  session,
  locale,
  chainAwaiting,
  viewerObscured,
  onClose,
  onOpenAuthorProfile,
  onStoryIndexChange,
  onStoriesExhausted,
}: {
  session: ViewerSession | null;
  locale: Locale;
  chainAwaiting: boolean;
  viewerObscured: boolean;
  onClose: () => void;
  onOpenAuthorProfile: () => void;
  onStoryIndexChange: (index: number) => void;
  onStoriesExhausted?: () => void;
}) {
  const { t } = useTranslation();
  const author =
    session?.author == null
      ? null
      : { ...session.author, profileHref: barberDetailHref(session.author.employeeId) };

  return (
    <EmployeeStoryViewer
      visible={session != null}
      author={author}
      stories={session?.stories ?? []}
      storyIndex={session?.storyIndex ?? 0}
      locale={locale}
      awaitingChain={chainAwaiting}
      obscured={viewerObscured}
      onClose={onClose}
      onOpenAuthorProfile={onOpenAuthorProfile}
      onStoryIndexChange={onStoryIndexChange}
      onStoriesExhausted={onStoriesExhausted}
      t={t}
    />
  );
}

function HomeStoryRingsProvider({
  children,
  tiles,
  locale,
}: {
  children: React.ReactNode;
  tiles: HomeStoryRingTile[];
  locale: Locale;
}) {
  const pathname = usePathname();
  const openingRef = useRef(false);
  const chainTilesRef = useRef<HomeStoryRingTile[] | null>(null);
  const awaitingProfileRouteRef = useRef(false);
  const [loadingEmployeeId, setLoadingEmployeeId] = useState<string | null>(null);
  const [session, setSession] = useState<ViewerSession | null>(null);
  const [chainAwaiting, setChainAwaiting] = useState(false);
  const [viewerObscured, setViewerObscured] = useState(false);

  useEffect(() => {
    if (!session || !viewerObscured) return;
    const onBarberDetail = pathname.includes('barber-detail');
    if (awaitingProfileRouteRef.current) {
      if (onBarberDetail) awaitingProfileRouteRef.current = false;
      return;
    }
    if (!onBarberDetail) setViewerObscured(false);
  }, [pathname, session, viewerObscured]);

  const tilesByEmployeeId = useMemo(
    () => indexHomeStoryRingTilesByEmployeeId(tiles),
    [tiles]
  );

  const loadStoriesForTile = useCallback(
    async (tile: HomeStoryRingTile): Promise<ViewerSession | null> => {
      const data = await fetchEmployeeStories(tile.slug, locale);
      if (!data?.stories.length) return null;
      const stories = mapEmployeeStoriesForViewer(data.stories);
      return {
        author: {
          employeeId: tile.employeeId,
          name: tile.name,
          avatarUrl: tile.avatarUrl,
        },
        stories,
        storyIndex: resolveStoryStartIndex(stories, tile.previewStoryId),
        chainTileIndex: tiles.findIndex((t) => t.employeeId === tile.employeeId),
        chainEnabled: false,
      };
    },
    [locale, tiles]
  );

  const withOpeningGuard = useCallback(
    async (employeeId: string | null, task: () => Promise<void>) => {
      if (openingRef.current) return;
      openingRef.current = true;
      if (employeeId) setLoadingEmployeeId(employeeId);
      try {
        await task();
      } finally {
        setLoadingEmployeeId(null);
        openingRef.current = false;
      }
    },
    []
  );

  const openStoriesFromTile = useCallback(
    async (tile: HomeStoryRingTile, options?: OpenOptions) => {
      await withOpeningGuard(tile.employeeId, async () => {
        const nextSession = await loadStoriesForTile(tile);
        if (!nextSession) return;
        chainTilesRef.current = options?.chain ? tiles : null;
        setSession({ ...nextSession, chainEnabled: Boolean(options?.chain) });
      });
    },
    [loadStoriesForTile, tiles, withOpeningGuard]
  );

  const closeViewer = useCallback(() => {
    chainTilesRef.current = null;
    setSession(null);
    setChainAwaiting(false);
    setViewerObscured(false);
    awaitingProfileRouteRef.current = false;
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
    const nextTile = chain[nextTileIndex]!;
    await withOpeningGuard(nextTile.employeeId, async () => {
      setChainAwaiting(true);
      try {
        const nextSession = await loadStoriesForTile(nextTile);
        if (!nextSession) closeViewer();
        else setSession({ ...nextSession, chainTileIndex: nextTileIndex, chainEnabled: true });
      } finally {
        setChainAwaiting(false);
      }
    });
  }, [closeViewer, loadStoriesForTile, session, withOpeningGuard]);

  const value = useMemo(
    () => ({ tiles, tilesByEmployeeId, loadingEmployeeId, openStoriesFromTile }),
    [loadingEmployeeId, openStoriesFromTile, tiles, tilesByEmployeeId]
  );

  return (
    <HomeStoryRingsContext.Provider value={value}>
      {children}
      <HomeStoryViewerLayer
        session={session}
        locale={locale}
        chainAwaiting={chainAwaiting}
        viewerObscured={viewerObscured}
        onClose={closeViewer}
        onOpenAuthorProfile={() => {
          awaitingProfileRouteRef.current = true;
          setViewerObscured(true);
        }}
        onStoryIndexChange={onStoryIndexChange}
        onStoriesExhausted={session?.chainEnabled ? onStoriesExhausted : undefined}
      />
    </HomeStoryRingsContext.Provider>
  );
}

export function useHomeStoryRings(): HomeStoryRingsContextValue {
  const ctx = useContext(HomeStoryRingsContext);
  if (!ctx) throw new Error('useHomeStoryRings must be used within HomeStoryRingsProvider');
  return ctx;
}

export function useOptionalHomeStoryRings(): HomeStoryRingsContextValue | null {
  return useContext(HomeStoryRingsContext);
}

/** Home stack — sync z homepage; `fetchTiles` pro rozvrh mimo stack. */
export function HomeStoryRingsScope({
  locale,
  children,
  fetchTiles = false,
}: {
  locale: Locale;
  children: React.ReactNode;
  fetchTiles?: boolean;
}) {
  const { tiles: fetched } = useHomeStoryRingTiles(locale, { enabled: fetchTiles });
  const [synced, setSynced] = useState<HomeStoryRingTile[]>([]);
  const tiles = fetchTiles ? fetched : synced;

  return (
    <HomeStoryTilesSyncContext.Provider value={setSynced}>
      <HomeStoryRingsProvider tiles={tiles} locale={locale}>
        {children}
      </HomeStoryRingsProvider>
    </HomeStoryTilesSyncContext.Provider>
  );
}

export function HomeStoryRingsTileSync({ tiles }: { tiles: HomeStoryRingTile[] }) {
  const syncTiles = useContext(HomeStoryTilesSyncContext);
  useEffect(() => {
    syncTiles(tiles);
  }, [syncTiles, tiles]);
  return null;
}

export function HomeStoryRingsFetchSync({ locale }: { locale: Locale }) {
  const { tiles } = useHomeStoryRingTiles(locale);
  return <HomeStoryRingsTileSync tiles={tiles} />;
}

/** @deprecated Alias — použij `HomeStoryRingsScope`. */
export const HomeStoryRingsHost = HomeStoryRingsScope;