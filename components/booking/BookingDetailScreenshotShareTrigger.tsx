import {
  requireOptionalNativeModule,
  type EventSubscription,
} from 'expo-modules-core';
import { useEffect, useRef } from 'react';
import { InteractionManager, Platform } from 'react-native';

const DEBOUNCE_MS = 2000;
const OPEN_DELAY_MS = 350;
const SCREENSHOT_EVENT = 'onScreenshot';

type ExpoScreenCaptureNative = {
  addListener: (eventName: string, listener: () => void) => EventSubscription;
  requestPermissionsAsync?: () => Promise<unknown>;
};

/**
 * Naslouchá screenshotu a otevře sdílení rezervace.
 * Nepoužívá import `expo-screen-capture` — ten při loadu vždy vyžaduje nativní modul.
 */
export default function BookingDetailScreenshotShareTrigger({
  onOpenShare,
}: {
  onOpenShare: () => void;
}) {
  const onOpenRef = useRef(onOpenShare);
  const lastScreenshotAtRef = useRef(0);
  onOpenRef.current = onOpenShare;

  useEffect(() => {
    if (Platform.OS === 'web') return;

    const native = requireOptionalNativeModule<ExpoScreenCaptureNative>('ExpoScreenCapture');
    if (!native?.addListener) return;

    let cancelled = false;
    let subscription: EventSubscription | undefined;

    void (async () => {
      if (Platform.OS === 'android' && native.requestPermissionsAsync) {
        try {
          await native.requestPermissionsAsync();
        } catch {
          // best-effort
        }
      }
      if (cancelled) return;

      subscription = native.addListener(SCREENSHOT_EVENT, () => {
        const now = Date.now();
        if (now - lastScreenshotAtRef.current < DEBOUNCE_MS) return;
        lastScreenshotAtRef.current = now;
        InteractionManager.runAfterInteractions(() => {
          setTimeout(() => onOpenRef.current(), OPEN_DELAY_MS);
        });
      });
    })();

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, []);

  return null;
}