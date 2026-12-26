import React, { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';

import ThemedText from '@/components/ThemedText';
import { useTranslation } from '@/hooks/useTranslation';
import { getBookingCountdownParts, type BookingCountdownParts } from '@/utils/bookingCountdownParts';

const AnimatedNumber = ({ value, className }: { value: number; className?: string }) => {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValue = useRef(value);
  const countAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (value === prevValue.current) return;
    const startValue = prevValue.current;
    prevValue.current = value;
    countAnim.setValue(0);
    const listener = countAnim.addListener(({ value: v }) => {
      setDisplayValue(Math.round(startValue + (value - startValue) * v));
    });
    Animated.timing(countAnim, { toValue: 1, duration: 400, useNativeDriver: false }).start();
    return () => {
      countAnim.removeListener(listener);
    };
  }, [value, countAnim]);

  const safe = Number.isFinite(displayValue) ? displayValue : 0;
  return <ThemedText className={className}>{safe}</ThemedText>;
};

type Props = {
  target: Date;
  /** `sm` = pill v seznamu rezervací (výchozí). `2xs` = home spotlight vpravo. */
  textSize?: 'sm' | 'xs' | '2xs';
  /** Pill — stejná typografie u „Za“, jednotek i čísel (parita web badge). */
  variant?: 'default' | 'pill';
  /** Spotlight — pod hodinu jen minuty (bez sekund). */
  hideSeconds?: boolean;
};

export default function BookingCountdownDisplay({
  target,
  textSize = 'sm',
  variant = 'default',
  hideSeconds = false,
}: Props) {
  const { t } = useTranslation();
  const [parts, setParts] = useState<BookingCountdownParts | null>(() =>
    getBookingCountdownParts(target)
  );

  useEffect(() => {
    const tick = () => setParts(getBookingCountdownParts(target));
    tick();
    const intervalMs = hideSeconds ? 60_000 : 1000;
    const id = setInterval(tick, intervalMs);
    return () => clearInterval(id);
  }, [target, hideSeconds]);

  if (!parts) return null;

  const textClass =
    variant === 'pill'
      ? textSize === '2xs'
        ? 'text-xs font-semibold leading-snug tabular-nums text-neutral-800 dark:text-neutral-200'
        : 'text-xs font-semibold tabular-nums text-neutral-800 dark:text-neutral-200'
      : textSize === 'xs' || textSize === '2xs'
        ? 'text-xs text-light-subtext dark:text-dark-subtext'
        : 'text-sm text-light-subtext dark:text-dark-subtext';

  const inPrefixClass =
    variant === 'pill' && textSize === '2xs'
      ? 'text-sm font-semibold leading-snug text-neutral-800 dark:text-neutral-200'
      : textClass;

  if (parts.type === 'days') {
    return (
      <View className="flex-row items-center">
        <ThemedText className={inPrefixClass}>{t('tripsIn')} </ThemedText>
        <AnimatedNumber value={parts.days} className={textClass} />
        <ThemedText className={textClass}> {t('tripsDays')}</ThemedText>
      </View>
    );
  }
  if (parts.type === 'hours') {
    return (
      <View className="flex-row items-center">
        <ThemedText className={inPrefixClass}>{t('tripsIn')} </ThemedText>
        <AnimatedNumber value={parts.hours} className={textClass} />
        <ThemedText className={textClass}> {t('tripsHours')} </ThemedText>
        <AnimatedNumber value={parts.minutes} className={textClass} />
        <ThemedText className={textClass}> {t('tripsMinutes')}</ThemedText>
      </View>
    );
  }
  if (hideSeconds) {
    return (
      <View className="flex-row items-center">
        <ThemedText className={inPrefixClass}>{t('tripsIn')} </ThemedText>
        <AnimatedNumber value={parts.minutes} className={textClass} />
        <ThemedText className={textClass}> {t('tripsMinutes')}</ThemedText>
      </View>
    );
  }
  return (
    <View className="flex-row items-center">
      <AnimatedNumber value={parts.minutes} className={textClass} />
      <ThemedText className={textClass}> {t('tripsMinutes')} </ThemedText>
      <AnimatedNumber value={parts.seconds} className={textClass} />
      <ThemedText className={textClass}> {t('tripsSeconds')}</ThemedText>
    </View>
  );
}
