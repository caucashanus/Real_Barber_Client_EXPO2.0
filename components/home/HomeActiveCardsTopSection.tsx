import React, { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, View } from 'react-native';

import type { HomeReadyPickupOrder } from '@/api/home';
import type { Booking } from '@/api/bookings';
import { HomeSpotlightCard } from '@/components/HomeSpotlightCard';
import HomeReadyPickupOrderCard from '@/components/home/HomeReadyPickupOrderCard';
import type { Locale } from '@/contexts/LanguageContext';
import type { TranslationKey } from '@/locales';
import { pickHomeSpotlight } from '@/utils/homeSpotlight';

const HOME_TIME_TICK_MS = 15_000;
const ROTATE_MS = 5000;

type Props = {
  bookings: Booking[];
  readyPickupOrders: HomeReadyPickupOrder[];
  t: (key: TranslationKey) => string;
  locale: Locale;
};

export default function HomeActiveCardsTopSection({
  bookings,
  readyPickupOrders,
  t,
  locale,
}: Props) {
  const [now, setNow] = useState(() => Date.now());
  const [showPickupSlide, setShowPickupSlide] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), HOME_TIME_TICK_MS);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  const spotlight = useMemo(() => pickHomeSpotlight(bookings, now), [bookings, now]);
  const pickups = readyPickupOrders;
  const firstPickup = pickups[0] ?? null;
  const restPickups = pickups.slice(1);
  const shouldRotate = Boolean(spotlight && firstPickup && !reduceMotion);

  useEffect(() => {
    if (!shouldRotate) {
      setShowPickupSlide(false);
      return;
    }
    const id = setInterval(() => setShowPickupSlide((v) => !v), ROTATE_MS);
    return () => clearInterval(id);
  }, [shouldRotate]);

  if (!spotlight && pickups.length === 0) return null;

  const gap = 'gap-2';

  if (shouldRotate) {
    return (
      <View className={`mb-6 ${gap}`}>
        {showPickupSlide && firstPickup ? (
          <HomeReadyPickupOrderCard order={firstPickup} t={t} />
        ) : spotlight ? (
          <HomeSpotlightCard
            spotlight={spotlight}
            nowMs={now}
            t={t}
            locale={locale}
            homeSurface
          />
        ) : null}
        {restPickups.map((order) => (
          <HomeReadyPickupOrderCard key={order.id} order={order} t={t} />
        ))}
      </View>
    );
  }

  return (
    <View className={`mb-6 ${gap}`}>
      {spotlight ? (
        <HomeSpotlightCard
          spotlight={spotlight}
          nowMs={now}
          t={t}
          locale={locale}
          homeSurface
        />
      ) : null}
      {pickups.map((order) => (
        <HomeReadyPickupOrderCard key={order.id} order={order} t={t} />
      ))}
    </View>
  );
}