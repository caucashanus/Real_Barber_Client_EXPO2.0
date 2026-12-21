import { router } from 'expo-router';

/** Fallback při cold start / deep linku bez historie (parita web `smartBack` → `/`). */
export const SMART_BACK_HOME_HREF = '/(tabs)/(home)/experience' as const;

export function performSmartBack(): void {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace(SMART_BACK_HOME_HREF);
}