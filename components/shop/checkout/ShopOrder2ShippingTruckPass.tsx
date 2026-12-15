import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import Icon from '@/components/Icon';
import { useAccentColor } from '@/contexts/AccentColorContext';

const LOOP_MS = 5500;
const TRUCK_BOX = 24;
const TRUCK_ICON = 20;
const EASE = Easing.bezier(0.42, 0, 0.18, 1);

function accentWithAlpha(hex: string, alpha: number): string {
  const normalized = hex.replace('#', '');
  if (normalized.length !== 6) return hex;
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

type PassLayoutProps = {
  className?: string;
  accentColor: string;
  animate: boolean;
};

function ShippingTruckPassLayout({ className, accentColor, animate }: PassLayoutProps) {
  const trackWidth = useSharedValue(0);
  const progress = useSharedValue(0);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!animate) {
      progress.value = 0;
      return;
    }
    progress.value = 0;
    progress.value = withRepeat(
      withTiming(1, { duration: LOOP_MS, easing: EASE }),
      -1,
      false
    );
  }, [animate, progress]);

  const lineStyle = useAnimatedStyle(() => {
    const t = progress.value;
    const opacity = interpolate(
      t,
      [0, 0.07, 0.13, 0.76, 0.84, 1],
      [0, 0, 1, 1, 0, 0],
      Extrapolation.CLAMP
    );
    const scaleX = interpolate(
      t,
      [0, 0.07, 0.13, 0.76, 0.84, 1],
      [0.12, 0.12, 1, 1, 0.12, 0.12],
      Extrapolation.CLAMP
    );
    return { opacity, transform: [{ scaleX }] };
  });

  const truckStyle = useAnimatedStyle(() => {
    const w = trackWidth.value;
    const t = progress.value;
    const translateX = interpolate(
      t,
      [0, 0.13, 0.48, 0.76, 1],
      [-0.08 * w, -0.08 * w, w * 0.5 - 12, w - 28, w + 8],
      Extrapolation.CLAMP
    );
    const opacity = interpolate(
      t,
      [0, 0.07, 0.13, 0.76, 0.84, 1],
      [0, 0, 1, 1, 0, 0],
      Extrapolation.CLAMP
    );
    const scale = interpolate(
      t,
      [0, 0.13, 0.48, 0.76, 1],
      [0.9, 1, 1.05, 1, 0.92],
      Extrapolation.CLAMP
    );
    return { opacity, transform: [{ translateX }, { scale }] };
  });

  const lineColors = [
    'transparent',
    accentWithAlpha(accentColor, 0.65),
    'transparent',
  ] as const;

  const staticTruckLeft = Math.max(0, width / 2 - TRUCK_BOX / 2);

  return (
    <View
      className={className}
      accessibilityElementsHidden>
      <View
        className="relative h-8 w-full overflow-hidden"
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          setWidth(w);
          trackWidth.value = w;
        }}>
        {animate ? (
          <Animated.View
            className="absolute inset-x-0"
            style={[{ bottom: 6, height: 2 }, lineStyle]}>
            <TrackLine colors={lineColors} />
          </Animated.View>
        ) : (
          <View className="absolute inset-x-0" style={{ bottom: 6, height: 2, opacity: 0.65 }}>
            <TrackLine colors={lineColors} />
          </View>
        )}

        {animate ? (
          <Animated.View
            className="absolute bottom-0 items-center justify-center"
            style={[{ width: TRUCK_BOX, height: TRUCK_BOX }, truckStyle]}>
            <Icon name="Truck" size={TRUCK_ICON} color={accentColor} />
          </Animated.View>
        ) : (
          <View
            className="absolute bottom-0 items-center justify-center"
            style={{
              width: TRUCK_BOX,
              height: TRUCK_BOX,
              left: staticTruckLeft,
            }}>
            <Icon name="Truck" size={TRUCK_ICON} color={accentColor} />
          </View>
        )}
      </View>
    </View>
  );
}

function TrackLine({ colors }: { colors: readonly [string, string, string] }) {
  return (
    <LinearGradient
      colors={[colors[0], colors[1], colors[2]]}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={{ flex: 1, height: 2 }}
    />
  );
}

type Props = {
  className?: string;
};

/** Dekorativní kamion + linka pod adresou (parita web `ShopOrder2ShippingTruckPass`). */
export default function ShopOrder2ShippingTruckPass({ className }: Props) {
  const { accentColor } = useAccentColor();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  return (
    <ShippingTruckPassLayout
      className={className}
      accentColor={accentColor}
      animate={!reduceMotion}
    />
  );
}