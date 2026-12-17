import { NativeModules, Platform } from 'react-native';

import type NetInfoDefault from '@react-native-community/netinfo';
import type { NetInfoState } from '@react-native-community/netinfo';

type NetInfoModule = typeof NetInfoDefault;

const ASSUMED_ONLINE: NetInfoState = {
  type: 'unknown',
  isConnected: true,
  isInternetReachable: true,
  details: null,
};

export function isNetInfoNativeAvailable(): boolean {
  if (Platform.OS === 'web') return false;
  return NativeModules.RNCNetInfo != null;
}

let cached: NetInfoModule | null | undefined;

/** NetInfo jen když je v binárce `RNCNetInfo` — jinak null (Expo Go, starý build). */
export function getNetInfoModule(): NetInfoModule | null {
  if (cached !== undefined) return cached;
  if (!isNetInfoNativeAvailable()) {
    cached = null;
    return null;
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  cached = require('@react-native-community/netinfo').default as NetInfoModule;
  return cached;
}

export const netInfoFallbackState = ASSUMED_ONLINE;