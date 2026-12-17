import { router } from 'expo-router';

/** In-app `/screens/map` — iOS (Apple Maps) + Android (Google Maps v APK). */
export function openBranchMapWithUserLocation(): void {
  router.push('/screens/map?mapUserLocation=1' as never);
}