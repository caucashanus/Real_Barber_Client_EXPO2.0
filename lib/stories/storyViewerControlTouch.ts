import type { MutableRefObject } from 'react';
import { Platform } from 'react-native';

type StopPropagationEvent = { stopPropagation?: () => void };

function stopPropagation(event: StopPropagationEvent) {
  event.stopPropagation?.();
}

/**
 * Like / mute — nepropagovat hold-pauzu na plátně (web stopPropagation) a na RN
 * potlačit `beginHoldPause`, když je control pod fullscreen overlayem.
 */
export function storyViewerControlTouchProps(suppressHoldPauseRef: MutableRefObject<boolean>) {
  const onStart = (event: StopPropagationEvent) => {
    stopPropagation(event);
    suppressHoldPauseRef.current = true;
  };
  const onEnd = (event: StopPropagationEvent) => {
    stopPropagation(event);
    suppressHoldPauseRef.current = false;
  };

  return {
    onTouchStart: onStart,
    onTouchEnd: onEnd,
    onTouchCancel: onEnd,
    onStartShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    ...(Platform.OS === 'web'
      ? {
          onPointerDown: onStart,
          onPointerUp: onEnd,
          onPointerCancel: onEnd,
        }
      : {}),
  };
}