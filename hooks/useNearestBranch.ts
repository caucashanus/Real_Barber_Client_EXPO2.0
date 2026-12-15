/** Nejbližší pobočka — session cache + foreground GPS (viz `requestForegroundCoordinates`). */
import * as Location from 'expo-location';
import { useCallback, useState } from 'react';

import { ALL_BRANCH_INTERNAL_IDS } from '@/constants/branchContacts';
import type { BranchInternalId } from '@/constants/crmBranchIds';
import type { NearestApiBranch } from '@/lib/branches/postNearestBranches';
import { postNearestBranches } from '@/lib/branches/postNearestBranches';
import { resolveCoarseUserLocationLabel } from '@/utils/formatCoarseUserLocation';
import {
  foregroundLocationErrorFromUnknown,
  readForegroundCoordinatesIfGranted,
  requestForegroundCoordinates,
  type ForegroundLocationError,
} from '@/utils/location/requestForegroundCoordinates';

export type NearestBranchError = ForegroundLocationError;

type ResolveResult = {
  nearest: NearestApiBranch | null;
  error: NearestBranchError | null;
  userLocationLabel: string | null;
};

let sessionNearest: NearestApiBranch | null = null;
let sessionLocationLabel: string | null = null;
let sessionError: NearestBranchError | null = null;
let inFlight: Promise<ResolveResult> | null = null;
let resolveGeneration = 0;

function clearSessionCache() {
  sessionNearest = null;
  sessionLocationLabel = null;
  sessionError = null;
  inFlight = null;
}

function isBranchInternalId(id: string): id is BranchInternalId {
  return ALL_BRANCH_INTERNAL_IDS.includes(id as BranchInternalId);
}

async function fetchNearestAtCoordinates(
  coords: { latitude: number; longitude: number }
): Promise<ResolveResult> {
  const result = await postNearestBranches(coords);

  if (!result.ok) {
    return { nearest: null, error: 'failed', userLocationLabel: null };
  }

  const first = result.branches[0];
  if (!first?.id || !isBranchInternalId(first.id)) {
    return { nearest: null, error: 'failed', userLocationLabel: null };
  }

  const userLocationLabel =
    (await resolveCoarseUserLocationLabel(coords.latitude, coords.longitude)) || null;

  return { nearest: first, error: null, userLocationLabel };
}

async function runNearestResolve(requestPermission: boolean): Promise<ResolveResult> {
  try {
    const coords = requestPermission
      ? await requestForegroundCoordinates()
      : await readForegroundCoordinatesIfGranted();
    return await fetchNearestAtCoordinates(coords);
  } catch (err) {
    if (__DEV__) console.warn('[nearest-branch] resolve failed', err);
    return {
      nearest: null,
      error: foregroundLocationErrorFromUnknown(err),
      userLocationLabel: null,
    };
  }
}

function applySession(result: ResolveResult) {
  sessionNearest = result.nearest;
  sessionLocationLabel = result.userLocationLabel;
  sessionError = result.error;
}

async function ensureNearest(requestPermission: boolean): Promise<ResolveResult> {
  if (sessionNearest && !sessionError) {
    return {
      nearest: sessionNearest,
      error: sessionError,
      userLocationLabel: sessionLocationLabel,
    };
  }

  if (!inFlight) {
    inFlight = runNearestResolve(requestPermission).finally(() => {
      inFlight = null;
    });
  }

  const result = await inFlight;
  applySession(result);
  return result;
}

export function useNearestBranch() {
  const [nearest, setNearest] = useState<NearestApiBranch | null>(sessionNearest);
  const [error, setError] = useState<NearestBranchError | null>(sessionError);
  const [userLocationLabel, setUserLocationLabel] = useState<string | null>(sessionLocationLabel);
  const [loading, setLoading] = useState(false);
  const [hasLocationPermission, setHasLocationPermission] = useState<boolean | null>(null);

  const applyResult = useCallback((result: ResolveResult) => {
    setNearest(result.nearest);
    setError(result.error);
    setUserLocationLabel(result.userLocationLabel);
  }, []);

  const prefetchNearest = useCallback(
    async (options?: { force?: boolean }) => {
      const permission = await Location.getForegroundPermissionsAsync();
      const granted = permission.status === 'granted';
      setHasLocationPermission(granted);

      if (!granted) {
        applyResult({
          nearest: sessionNearest,
          error: sessionError,
          userLocationLabel: sessionLocationLabel,
        });
        return;
      }

      if (options?.force) {
        clearSessionCache();
      }

      if (sessionNearest && !sessionError && !options?.force) {
        applyResult({
          nearest: sessionNearest,
          error: sessionError,
          userLocationLabel: sessionLocationLabel,
        });
        return;
      }

      setLoading(true);
      try {
        const result = await ensureNearest(false);
        applyResult(result);
      } finally {
        setLoading(false);
      }
    },
    [applyResult]
  );

  const resolveNearest = useCallback(async () => {
    const generation = ++resolveGeneration;
    clearSessionCache();

    setLoading(true);
    setError(null);
    try {
      const result = await runNearestResolve(true);
      if (generation !== resolveGeneration) return;

      applySession(result);
      applyResult(result);
      setHasLocationPermission(result.error !== 'denied');
    } finally {
      if (generation === resolveGeneration) {
        setLoading(false);
      }
    }
  }, [applyResult]);

  const resetSession = useCallback(() => {
    resolveGeneration += 1;
    clearSessionCache();
    setNearest(null);
    setError(null);
    setUserLocationLabel(null);
    setLoading(false);
  }, []);

  return {
    nearest,
    error,
    loading,
    userLocationLabel,
    hasLocationPermission,
    prefetchNearest,
    resolveNearest,
    resetSession,
  };
}