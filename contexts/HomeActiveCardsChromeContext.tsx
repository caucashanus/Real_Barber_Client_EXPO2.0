import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { AccessibilityInfo, Animated, View, type ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router/react-navigation';

import type { HomeReadyPickupOrder } from '@/api/home';
import type { Booking } from '@/api/bookings';
import type { Locale } from '@/contexts/LanguageContext';
import type { TranslationKey } from '@/locales';
import { HomeSpotlightCard } from '@/components/HomeSpotlightCard';
import HomeReadyPickupOrderCard from '@/components/home/HomeReadyPickupOrderCard';
import {
  HOME_ACTIVE_CARDS_ROTATE_MS,
  type HomeActiveCardSurface,
} from '@/constants/homeActiveCards';
import { pickHomeSpotlight } from '@/utils/homeSpotlight';

const HOME_TIME_TICK_MS = 15_000;
const CROSSFADE_MS = 280;

type ChromeProviderProps = {
  children: React.ReactNode;
  bookings: Booking[];
  readyPickupOrders: HomeReadyPickupOrder[];
  t: (key: TranslationKey) => string;
  locale: Locale;
  scrollRef: RefObject<ScrollView | null>;
  enabled: boolean;
  /** Napojení na `ScrollView.onScroll` mimo provider. */
  onScrollReady?: (handler: () => void) => void;
};

type ChromeContextValue = {
  hasActiveSlides: boolean;
  showFloatingDock: boolean;
  registerTopSectionAnchor: (node: View | null) => void;
  onTopSectionLayout: () => void;
  onHomeScroll: () => void;
  renderRotator: (surface: HomeActiveCardSurface) => React.ReactNode;
  renderRestPickups: () => React.ReactNode;
};

const HomeActiveCardsChromeContext = createContext<ChromeContextValue | null>(null);

function useRotatorOpacity(showPickupSlide: boolean, reduceMotion: boolean) {
  const spotlightOpacity = useRef(new Animated.Value(showPickupSlide ? 0 : 1)).current;
  const pickupOpacity = useRef(new Animated.Value(showPickupSlide ? 1 : 0)).current;

  useEffect(() => {
    if (reduceMotion) {
      spotlightOpacity.setValue(showPickupSlide ? 0 : 1);
      pickupOpacity.setValue(showPickupSlide ? 1 : 0);
      return;
    }
    Animated.parallel([
      Animated.timing(spotlightOpacity, {
        toValue: showPickupSlide ? 0 : 1,
        duration: CROSSFADE_MS,
        useNativeDriver: true,
      }),
      Animated.timing(pickupOpacity, {
        toValue: showPickupSlide ? 1 : 0,
        duration: CROSSFADE_MS,
        useNativeDriver: true,
      }),
    ]).start();
  }, [pickupOpacity, reduceMotion, showPickupSlide, spotlightOpacity]);

  return { spotlightOpacity, pickupOpacity };
}

export function HomeActiveCardsChromeProvider({
  children,
  bookings,
  readyPickupOrders,
  t,
  locale,
  scrollRef,
  enabled,
  onScrollReady,
}: ChromeProviderProps) {
  const [now, setNow] = useState(() => Date.now());
  const [showPickupSlide, setShowPickupSlide] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [isTopSectionVisible, setIsTopSectionVisible] = useState(true);
  const [rotatorHeight, setRotatorHeight] = useState(0);

  const anchorRef = useRef<View | null>(null);
  const scrollWindowRef = useRef({ y: 0, height: 0 });

  const spotlight = useMemo(() => pickHomeSpotlight(bookings, now), [bookings, now]);
  const firstPickup = readyPickupOrders[0] ?? null;
  const restPickups = readyPickupOrders.slice(1);
  const shouldRotate = Boolean(enabled && spotlight && firstPickup && !reduceMotion);
  const hasActiveSlides = Boolean(enabled && (spotlight || readyPickupOrders.length > 0));
  const showFloatingDock = Boolean(hasActiveSlides && !isTopSectionVisible);

  const { spotlightOpacity, pickupOpacity } = useRotatorOpacity(
    showPickupSlide,
    reduceMotion
  );

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), HOME_TIME_TICK_MS);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  useEffect(() => {
    if (!shouldRotate) {
      setShowPickupSlide(false);
      return;
    }
    const id = setInterval(
      () => setShowPickupSlide((v) => !v),
      HOME_ACTIVE_CARDS_ROTATE_MS
    );
    return () => clearInterval(id);
  }, [shouldRotate]);

  const measureIntersection = useCallback(() => {
    const anchor = anchorRef.current;
    const scrollNode = scrollRef.current;
    if (!anchor || !scrollNode) return;

    scrollNode.measureInWindow((_sx, scrollY, _sw, scrollHeight) => {
      scrollWindowRef.current = { y: scrollY, height: scrollHeight };
      anchor.measureInWindow((_ax, anchorY, _aw, anchorHeight) => {
        const viewportTop = scrollY;
        const viewportBottom = scrollY + scrollHeight;
        const sectionTop = anchorY;
        const sectionBottom = anchorY + anchorHeight;
        const intersects = sectionBottom > viewportTop && sectionTop < viewportBottom;
        setIsTopSectionVisible(intersects);
      });
    });
  }, [scrollRef]);

  const registerTopSectionAnchor = useCallback(
    (node: View | null) => {
      anchorRef.current = node;
      if (node) {
        requestAnimationFrame(() => measureIntersection());
      }
    },
    [measureIntersection]
  );

  const onHomeScroll = useCallback(() => {
    measureIntersection();
  }, [measureIntersection]);

  useEffect(() => {
    onScrollReady?.(onHomeScroll);
  }, [onHomeScroll, onScrollReady]);

  useFocusEffect(
    useCallback(() => {
      setIsTopSectionVisible(true);
      requestAnimationFrame(() => measureIntersection());
      return () => setIsTopSectionVisible(true);
    }, [measureIntersection])
  );

  const renderSpotlight = useCallback(
    (surface: HomeActiveCardSurface) =>
      spotlight ? (
        <HomeSpotlightCard
          spotlight={spotlight}
          nowMs={now}
          t={t}
          locale={locale}
          homeSurface
          surface={surface}
        />
      ) : null,
    [locale, now, spotlight, t]
  );

  const renderPickup = useCallback(
    (order: HomeReadyPickupOrder, surface: HomeActiveCardSurface) => (
      <HomeReadyPickupOrderCard order={order} t={t} surface={surface} />
    ),
    [t]
  );

  const renderRotator = useCallback(
    (surface: HomeActiveCardSurface) => {
      if (!hasActiveSlides) return null;

      if (!shouldRotate) {
        return (
          <View>
            {spotlight ? renderSpotlight(surface) : null}
            {!spotlight && firstPickup ? renderPickup(firstPickup, surface) : null}
          </View>
        );
      }

      const spotlightNode = spotlight ? renderSpotlight(surface) : null;
      const pickupNode = firstPickup ? renderPickup(firstPickup, surface) : null;

      return (
        <View
          className="relative w-full"
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height;
            if (h > rotatorHeight) setRotatorHeight(h);
          }}
          style={rotatorHeight > 0 ? { minHeight: rotatorHeight } : undefined}>
          {spotlightNode ? (
            <Animated.View
              style={{
                opacity: spotlightOpacity,
                position: showPickupSlide ? 'absolute' : 'relative',
                left: 0,
                right: 0,
                top: 0,
              }}
              pointerEvents={showPickupSlide ? 'none' : 'auto'}>
              {spotlightNode}
            </Animated.View>
          ) : null}
          {pickupNode ? (
            <Animated.View
              style={{
                opacity: pickupOpacity,
                position: showPickupSlide ? 'relative' : 'absolute',
                left: 0,
                right: 0,
                top: 0,
              }}
              pointerEvents={showPickupSlide ? 'auto' : 'none'}>
              {pickupNode}
            </Animated.View>
          ) : null}
        </View>
      );
    },
    [
      firstPickup,
      hasActiveSlides,
      pickupOpacity,
      renderPickup,
      renderSpotlight,
      rotatorHeight,
      shouldRotate,
      showPickupSlide,
      spotlight,
      spotlightOpacity,
    ]
  );

  const renderRestPickups = useCallback(
    () =>
      restPickups.map((order) => (
        <HomeReadyPickupOrderCard key={order.id} order={order} t={t} surface="inline" />
      )),
    [restPickups, t]
  );

  const value = useMemo(
    () => ({
      hasActiveSlides,
      showFloatingDock,
      registerTopSectionAnchor,
      onTopSectionLayout: measureIntersection,
      onHomeScroll,
      renderRotator,
      renderRestPickups,
    }),
    [
      hasActiveSlides,
      measureIntersection,
      onHomeScroll,
      registerTopSectionAnchor,
      renderRestPickups,
      renderRotator,
      showFloatingDock,
    ]
  );

  return (
    <HomeActiveCardsChromeContext.Provider value={value}>
      {children}
    </HomeActiveCardsChromeContext.Provider>
  );
}

export function useHomeActiveCardsChrome(): ChromeContextValue {
  const ctx = useContext(HomeActiveCardsChromeContext);
  if (!ctx) {
    throw new Error('useHomeActiveCardsChrome must be used within HomeActiveCardsChromeProvider');
  }
  return ctx;
}

export function useOptionalHomeActiveCardsChrome(): ChromeContextValue | null {
  return useContext(HomeActiveCardsChromeContext);
}