import { useFocusEffect } from "expo-router/react-navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DeviceEventEmitter } from 'react-native';

import { getHome, type HomeReadyPickupOrder, type HomeReferralPromo } from '@/api/home';
import type { Booking } from '@/api/bookings';
import type { ClientCoupon } from '@/api/client-coupons';
import type { ClientPoster } from '@/api/client-posters';
import type { HomepageNextSlot, HomepageTodayTeamMember } from '@/api/homeTeamTypes';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTranslation } from '@/hooks/useTranslation';
import {
  ackListingFetch,
  shouldRefetchListing,
} from '@/lib/availability/listingCache';
import {
  buildHomeTodayTeamCards,
  mergeTodayTeamWithAvailability,
  type HomeTodayTeamCardModel,
} from '@/utils/homeTodayTeamHelpers';
import { warmBranchHomeSlotsCatalogFromHomeResponse } from '@/utils/fetchBranchHomeSlotsCatalog';
import {
  consumeColdStartHomePrefetch,
  hasColdStartHomePrefetch,
} from '@/lib/coldStartHomePrefetch';
import { getPragueTodayDateString } from '@/utils/teamMemberPageHelpers';
import { loadHomeStoryRingTiles, type HomeStoryRingTile } from '@/utils/homeStoryRingTiles';

type MergedTodayTeamMember = HomepageTodayTeamMember & { nextSlots: HomepageNextSlot[] };

function homeListingKey(today: string, locale: string, apiToken?: string | null): string {
  return `home:${today}:${locale}:${apiToken ?? 'guest'}`;
}

export function useHomePage() {
  const { apiToken } = useAuth();
  const { locale } = useLanguage();
  const { t } = useTranslation();
  const today = useMemo(() => getPragueTodayDateString(), []);
  const listingKey = useMemo(
    () => homeListingKey(today, locale, apiToken),
    [today, locale, apiToken]
  );

  const [loading, setLoading] = useState(() => !hasColdStartHomePrefetch());
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [readyPickupOrders, setReadyPickupOrders] = useState<HomeReadyPickupOrder[]>([]);
  const [coupons, setCoupons] = useState<ClientCoupon[]>([]);
  const [posters, setPosters] = useState<ClientPoster[]>([]);
  const [referral, setReferral] = useState<HomeReferralPromo | null>(null);
  const [members, setMembers] = useState<MergedTodayTeamMember[]>([]);
  const [storyTiles, setStoryTiles] = useState<HomeStoryRingTile[]>([]);
  const [storyUnviewedRingCount, setStoryUnviewedRingCount] = useState<number | undefined>(
    undefined
  );
  const [homeReferenceDate, setHomeReferenceDate] = useState(today);
  const lastFetchedAtRef = useRef(0);
  const inflightRef = useRef<Promise<void> | null>(null);

  const applyHomeData = useCallback(
    (data: Awaited<ReturnType<typeof getHome>>) => {
      const team = data.todayTeam ?? [];
      setHomeReferenceDate(data.meta?.date?.trim() || today);
      setMembers(mergeTodayTeamWithAvailability(team, data.availability));
      setBookings(data.bookings ?? []);
      setReadyPickupOrders(data.readyPickupOrders ?? []);
      setCoupons(data.coupons ?? []);
      setPosters(data.posters ?? []);
      setReferral(data.referral ?? null);
      lastFetchedAtRef.current = Date.now();
      ackListingFetch(listingKey);
      if (apiToken) {
        warmBranchHomeSlotsCatalogFromHomeResponse(data, locale, t, apiToken, today);
      }
    },
    [apiToken, listingKey, locale, t, today]
  );

  const homeContextDate = homeReferenceDate || today;

  const loadHome = useCallback(
    async (options?: { force?: boolean; silent?: boolean }) => {
      const needsFetch = shouldRefetchListing(listingKey, lastFetchedAtRef.current, {
        force: options?.force,
      });
      if (!needsFetch) return;

      if (inflightRef.current) return inflightRef.current;

      if (!options?.silent) {
        setError(null);
      }

      inflightRef.current = (async () => {
        try {
          const [data, rings] = await Promise.all([
            getHome({ date: today, locale, apiToken }),
            apiToken?.trim()
              ? loadHomeStoryRingTiles(locale, apiToken)
              : Promise.resolve({ tiles: [] as HomeStoryRingTile[] }),
          ]);
          applyHomeData(data);
          setStoryTiles(rings.tiles);
          setStoryUnviewedRingCount(rings.unviewedRingCount);
        } catch (e) {
          if (options?.force && lastFetchedAtRef.current === 0) {
            setMembers([]);
            setBookings([]);
            setCoupons([]);
            setPosters([]);
            setReferral(null);
            setStoryTiles([]);
            setStoryUnviewedRingCount(undefined);
          }
          if (!options?.silent) {
            setError(e instanceof Error ? e.message : 'Failed to load');
          }
        } finally {
          inflightRef.current = null;
        }
      })();

      return inflightRef.current;
    },
    [apiToken, applyHomeData, listingKey, locale, today]
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadHome({ force: true });
    } finally {
      setRefreshing(false);
    }
  }, [loadHome]);

  useEffect(() => {
    const prefetched = consumeColdStartHomePrefetch();
    if (prefetched) {
      applyHomeData(prefetched);
      setLoading(false);
      return;
    }

    setLoading(true);
    loadHome({ force: true })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [applyHomeData, loadHome]);

  useFocusEffect(
    useCallback(() => {
      loadHome({ silent: true }).catch(() => {});
    }, [loadHome])
  );

  const cards: HomeTodayTeamCardModel[] = useMemo(
    () =>
      buildHomeTodayTeamCards({
        members,
        locale,
        t,
        today: homeContextDate,
        referenceDayIso: homeContextDate,
      }),
    [homeContextDate, locale, members, t]
  );

  return {
    cards,
    bookings,
    readyPickupOrders,
    coupons,
    posters,
    referral,
    storyTiles,
    storyUnviewedRingCount,
    loading,
    refreshing,
    error,
    refresh,
  };
}
