import { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

const FADE_MS = 300;

/** Jemný fade ikony košíku při přechodu 0 → >0. */
export function useShopPdpCartShortcutFade(itemCount: number) {
  const opacity = useRef(new Animated.Value(itemCount > 0 ? 1 : 0)).current;
  const prevCountRef = useRef(itemCount);

  useEffect(() => {
    const prev = prevCountRef.current;
    prevCountRef.current = itemCount;

    if (itemCount <= 0) {
      opacity.setValue(0);
      return;
    }
    if (prev === 0) {
      opacity.setValue(0);
      Animated.timing(opacity, { toValue: 1, duration: FADE_MS, useNativeDriver: true }).start();
      return;
    }
    opacity.setValue(1);
  }, [itemCount, opacity]);

  return opacity;
}