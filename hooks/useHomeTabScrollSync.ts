import { useFocusEffect } from 'expo-router/react-navigation';
import { useCallback, useContext, useMemo, useRef, type RefObject } from 'react';
import {
  Animated,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
} from 'react-native';

import { ScrollContext } from '@/app/(tabs)/(home)/_layout';

type UseHomeTabScrollSyncOptions = {
  scrollRef?: RefObject<ScrollView | null>;
  onScrollOffset?: (offsetY: number) => void;
  onScrollEvent?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  /**
   * Klasický onScroll (ne Animated.event) — spolehlivé ticky při tažení prstem.
   * HomeTabs scrollY se aktualizuje ručně přes setValue.
   */
  preferNativeOnScroll?: boolean;
};

/** Sdílený scroll offset pro HomeTabs — sync při návratu na tab. */
export function useHomeTabScrollSync(options?: UseHomeTabScrollSyncOptions) {
  const scrollY = useContext(ScrollContext);
  const internalScrollRef = useRef<ScrollView>(null);
  const scrollRef = options?.scrollRef ?? internalScrollRef;
  const lastOffsetYRef = useRef(0);
  const onScrollOffsetRef = useRef(options?.onScrollOffset);
  const onScrollEventRef = useRef(options?.onScrollEvent);
  onScrollOffsetRef.current = options?.onScrollOffset;
  onScrollEventRef.current = options?.onScrollEvent;

  useFocusEffect(
    useCallback(() => {
      scrollY.setValue(lastOffsetYRef.current);
    }, [scrollY])
  );

  const nativeOnScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = event.nativeEvent.contentOffset.y;
      lastOffsetYRef.current = y;
      scrollY.setValue(y);
      onScrollOffsetRef.current?.(y);
      onScrollEventRef.current?.(event);
    },
    [scrollY]
  );

  const animatedOnScroll = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: false,
        listener: (event: NativeSyntheticEvent<NativeScrollEvent>) => {
          const y = event.nativeEvent.contentOffset.y;
          lastOffsetYRef.current = y;
          onScrollOffsetRef.current?.(y);
          onScrollEventRef.current?.(event);
        },
      }),
    [scrollY]
  );

  const preferNative = options?.preferNativeOnScroll === true;

  return {
    scrollRef,
    scrollY,
    onScroll: preferNative ? nativeOnScroll : animatedOnScroll,
    scrollEventThrottle: 16 as const,
    animatedScroll: !preferNative,
    lastOffsetYRef,
  };
}