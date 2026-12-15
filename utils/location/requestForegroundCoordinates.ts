import * as Location from 'expo-location';

const LOCATION_TIMEOUT_MS = 12_000;
const LAST_KNOWN_MAX_AGE_MS = 60_000;

export type ForegroundCoordinates = {
  latitude: number;
  longitude: number;
};

export type ForegroundLocationError = 'denied' | 'unavailable' | 'failed';

export function foregroundLocationErrorFromUnknown(error: unknown): ForegroundLocationError {
  const code = error instanceof Error ? error.message : '';
  if (code === 'location_denied') return 'denied';
  if (code === 'location_unavailable') return 'unavailable';
  return 'failed';
}

async function ensureLocationServicesEnabled(): Promise<void> {
  const servicesEnabled = await Location.hasServicesEnabledAsync();
  if (!servicesEnabled) throw new Error('location_unavailable');
}

function toCoordinates(position: Location.LocationObject): ForegroundCoordinates {
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
}

export async function readForegroundCoordinatesIfGranted(): Promise<ForegroundCoordinates> {
  const permission = await Location.getForegroundPermissionsAsync();
  if (permission.status !== 'granted') throw new Error('location_denied');

  await ensureLocationServicesEnabled();

  const lastKnown = await Location.getLastKnownPositionAsync();
  if (lastKnown && Date.now() - lastKnown.timestamp <= LAST_KNOWN_MAX_AGE_MS) {
    return toCoordinates(lastKnown);
  }

  const position = await Promise.race([
    Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
    new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('location_timeout')), LOCATION_TIMEOUT_MS);
    }),
  ]);

  return toCoordinates(position);
}

/** Requests foreground permission when needed, then returns device coordinates. */
export async function requestForegroundCoordinates(): Promise<ForegroundCoordinates> {
  await ensureLocationServicesEnabled();

  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.status !== 'granted') throw new Error('location_denied');

  return readForegroundCoordinatesIfGranted();
}

export async function requestForegroundCoordinatesOrNull(): Promise<ForegroundCoordinates | null> {
  try {
    return await requestForegroundCoordinates();
  } catch {
    return null;
  }
}