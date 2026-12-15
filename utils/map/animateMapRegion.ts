import type { RefObject } from 'react';
import type MapView from 'react-native-maps';

export function animateMapRegion(
  mapRef: RefObject<MapView | null>,
  latitude: number,
  longitude: number,
  latitudeDelta: number,
  durationMs = 500
): void {
  requestAnimationFrame(() => {
    mapRef.current?.animateToRegion(
      { latitude, longitude, latitudeDelta, longitudeDelta: latitudeDelta },
      durationMs
    );
  });
}